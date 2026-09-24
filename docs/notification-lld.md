# Notification Module — LLD (diagrams)

**Status:** Stage 1 (pub/sub + SSE) and Stage 2 (inject fan-out per channel) implemented.  
**Last updated:** 2026-09-23  
**Scope:** Async delivery via TaskIQ, multi-channel push (in-app first), Redis pub/sub + SSE for in-app realtime.  
**Errors:** See `server/src/modules/notification/domain/exceptions.py`.  
**Public imports:** `from modules.notification import ...` (enqueue DTOs, enums, inject service type, caller-facing exceptions).

---

## 1. End-to-end delivery sequence

```mermaid
sequenceDiagram
    participant Caller as CallerModule
    participant Inj as NotificationInjectService
    participant Pref as NotificationPreferenceService
    participant Q as TaskIQ
    participant UC as NotificationUsecaseService
    participant Push as IPushNotification
    participant DB as Postgres
    participant PS as NotificationPubsubService
    participant Redis as Redis
    participant SSE as SSE_Stream

    Caller->>Inj: enqueue NotificationJobEnqueuePayload
    Inj->>Pref: get_channels
    alt no channels
        Inj-->>Caller: NotificationNoDeliveryChannelsError
    end
    loop each channel
        Inj->>Q: kiq NotificationJobPayload with channel
    end
    Q->>UC: process job
    UC->>Push: push draft
    Push->>DB: flush in_app
    UC->>DB: commit
    opt need_pubsub
        UC->>PS: publish channel draft_or_schema
        PS->>Redis: PUBLISH NOTIFICATION userId channel
        SSE->>Redis: SUBSCRIBE same key
        Redis-->>SSE: JSON NotificationResponseSchema
    end
```



---

## 2. Layer and component flow

```mermaid
flowchart TB
    subgraph callers [Callers]
        Invite[BusinessInviteService]
    end

    subgraph app [FastAPI app InfrastructureUnitOfWork]
        Inj[NotificationInjectService]
        Pref[NotificationPreferenceService]
        GetSvc[InAppNotificationGetService]
    end

    subgraph presentation [Presentation]
        GetRoute["GET /api/v1/notifications"]
        SseRoute["GET /api/v1/notifications/stream/channel"]
        SseSvc[NotificationSseStreamService]
    end

    subgraph async [Async boundary]
        Q[TaskIQ queue notifications]
        Task[process_notification_task]
    end

    subgraph worker [NotificationWorkerUnitOfWork]
        UC[NotificationUsecaseService]
        TReg[NotificationTemplateRegistry]
        PushReg[NotificationPushServicesRegistry]
        InApp[InAppPushNotificationService]
        PubSvc[NotificationPubsubService]
    end

    subgraph infra [Infrastructure]
        Repo[InAppNotificationRepository]
        RedisRepo[RedisNotificationPubsubRepository]
        RedisPub[Redis publish pool]
        RedisSse[Redis SSE pool]
    end

    Invite --> Inj
    Inj --> Pref
    Inj --> Q
    Q --> Task
    Task --> UC
    UC --> TReg
    UC --> PushReg
    PushReg --> InApp
    InApp --> Repo
    UC --> PubSvc
    PubSvc --> RedisRepo
    RedisRepo --> RedisPub
    GetRoute --> GetSvc
    GetSvc --> Repo
    SseRoute --> SseSvc
    SseSvc --> RedisSse
    PubSvc -.->|"build_key NOTIFICATION userId channel"| RedisSse
```



---

## 3. Class diagram

Legend (Mermaid): `..|>` interface implementation · `*--` composition · `o--` aggregation · `-->` association / uses.

```mermaid
classDiagram
    direction TB
    namespace Entities{

        class NotificationType(Enum){
            <<Entity>>
            INVITATION = "invitation"
        }

        class NotificationChannel(Enum){
            <<Entity>>
            IN_APP="inApp"
        }

        class Notification{
            <<inAppEntity>>
            +id int
            +user_id int
            +title str
            +message str
            +type NotificationType
            +extra_data dict
          
        }
    }

    namespace DTOs {
        class NotificationJobEnqueuePayload {
            <<DTO>>
            +user_id int
            +type NotificationType
            +template_context dict
        }
        class NotificationJobPayload {
            <<DTO>>
            +channel NotificationChannel
            +user_id int
            +type NotificationType
            +template_context dict
        }
        class NotificationEnqueueResult {
            <<DTO>>
            +job_id str
            +success bool
            +error str
        }
        class NotificationMessageTemplate {
            <<DTO>>
            +title str
            +message str
        }
        class RenderedNotificationDraft {
            <<DTO>>
            +user_id int
            +type NotificationType
            +title str
            +message str
            +extra_data dict
        }
        class NotificationResponseSchema {
            <<DTO>>
            +id int
            +user_id int
            +title str
            +message str
            +type NotificationType
            +extra_data dict
            +created_at datetime
            +updated_at datetime
        }
    }

    class NotificationInjectService {
        +enqueue(payload) list
    }

    class NotificationPreferenceService {
        +get_channels(user_id, type) list
    }

    class process_notification_task {
        <<TaskIQ>>
        +run(payload dict) None
    }

    class NotificationUsecaseService {
        +process(payload) None
    }

    class INotificationTemplateValidator {
        <<interface>>
        +notification_type NotificationType
        +validate(template_context) dict
        +template()
    }

    class InvitationNotificationTemplateValidator {
        +notification_type NotificationType
        +validate(template_context) dict
        +template()
    }

    class NotificationTemplateRegistry {
        -_validators map<NotificationType, INotificationTemplateValidator>
        +validate_and_get_template(type, context) tuple
    }

    class NotificationPushServicesRegistry {
        -_services map<NotificationChannel, IPushNotification>
        +get_service(channel) IPushNotification
    }

    class IPushNotification {
        <<interface>>
        +channel NotificationChannel
        +need_pubsub bool
        +push(draft)
    }

    class InAppPushNotificationService {
        +channel NotificationChannel
        +need_pubsub bool
        +push(draft) 
    }

    class NotificationPubsubService {
        +build_key(user_id, channel) str
        +to_response_schema(channel, draft)
        +publish(channel, draft) None
    }

    class INotificationPubsubRepository {
        <<interface>>
        +publish(channel, message) None
    }

    class RedisNotificationPubsubRepository {
        +publish(channel, message) None
    }

    class IInAppNotificationCreateRepository {
        <<interface>>
        +create_notification(notification) Notification
    }

    class IInAppNotificationGetRepository {
        <<interface>>
        +get_notifications(user_id) list
    }

    class InAppNotificationRepository {
        +create_notification(notification) Notification
        +get_notifications(user_id) list
    }

    class InAppNotificationGetService {
        +get_notifications(user_id) list
    }

   

    InvitationNotificationTemplateValidator ..|> INotificationTemplateValidator
    InAppPushNotificationService ..|> IPushNotification
    RedisNotificationPubsubRepository ..|> INotificationPubsubRepository
    InAppNotificationRepository ..|> IInAppNotificationCreateRepository
    InAppNotificationRepository ..|> IInAppNotificationGetRepository

    NotificationTemplateRegistry o-- INotificationTemplateValidator
    NotificationPushServicesRegistry o-- IPushNotification

    NotificationInjectService --> NotificationPreferenceService
    NotificationInjectService --> process_notification_task
    process_notification_task --> NotificationUsecaseService

    NotificationUsecaseService --> NotificationTemplateRegistry
    NotificationUsecaseService --> NotificationPushServicesRegistry
    NotificationUsecaseService --> NotificationPubsubService

    InAppPushNotificationService --> IInAppNotificationCreateRepository
    NotificationPubsubService --> INotificationPubsubRepository
    InAppNotificationGetService --> IInAppNotificationGetRepository
```



---

## 4. HTTP read and SSE sequence

```mermaid
sequenceDiagram
    participant Client as WebClient
    participant API as FastAPI
    participant UOW as InfrastructureUnitOfWork
    participant UserSvc as UserService
    participant GetSvc as InAppNotificationGetService
    participant SseSvc as NotificationSseStreamService
    participant Redis as Redis_SSE

    Client->>API: GET /api/v1/notifications Bearer token
    API->>UOW: resolve user by Clerk sub
    UOW->>UserSvc: get_user_by_clerk_id
    UOW->>GetSvc: get_notifications user_id
    GetSvc-->>Client: list NotificationResponseSchema

    Client->>API: GET /api/v1/notifications/stream/inApp Bearer token
    API->>UOW: resolve user by Clerk sub
    UOW->>UserSvc: get_user_by_clerk_id
    API->>SseSvc: stream_events user_id IN_APP
    SseSvc->>Redis: SUBSCRIBE NOTIFICATION userId inApp
    Redis-->>SseSvc: pubsub message
    SseSvc-->>Client: SSE data JSON
```



