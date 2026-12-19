from taskiq.middlewares import SimpleRetryMiddleware
from taskiq.abc.middleware import TaskiqMiddleware
from taskiq_redis import ListQueueBroker, RedisAsyncResultBackend, RedisStreamBroker
from config.settings import taskiq_config
from shared.logger import get_scaly_logger
from config.database import db, init_db
from config.redis import close_redis, init_redis
import shared.registry  # noqa: F401  — register all ORM models before task discovery
from taskiq import TaskiqState, TaskiqEvents
logger = get_scaly_logger(name=__name__)


# Very bad practice to do this, open close connection to database in every task, [will remove later]
# class CustomStartupHook(TaskiqMiddleware):
#     async def startup(self) -> None:
#         logger.info("TaskIQ broker is initializing! Running onstart hook...")
#         await init_db() 
#         import modules.webhook.infrastructure.worker.clerk_event_task as clerk_event_task # noqa: F401
        
#         logger.info("TaskIQ broker initialized successfully...")

#     async def shutdown(self) -> None:
#         logger.info("TaskIQ broker shutting down...")
#         await db.close()
#         logger.info("TaskIQ broker shut down successfully...")

if not taskiq_config.TASKIQ_BROKER_URL:
    raise RuntimeError(
        "TASKIQ_BROKER_URL or REDIS_URL must be set for the TaskIQ broker"
    )
if not taskiq_config.TASKIQ_RESULT_BACKEND:
    raise RuntimeError(
        "TASKIQ_RESULT_BACKEND or REDIS_URL must be set for TaskIQ results"
    )

result_backend = RedisAsyncResultBackend(
    redis_url=taskiq_config.TASKIQ_RESULT_BACKEND,
    keep_results=True,
    result_ex_time=taskiq_config.TASKIQ_BACKEND_TTL,
)

broker = (
    RedisStreamBroker(
        taskiq_config.TASKIQ_BROKER_URL,
        socket_timeout=None,
        socket_connect_timeout=None,
        consumer_group_name="scalyai_workers",
        additional_streams={
            "clerk_events": ">",
            "notifications": ">",
        },
        
    )
    .with_result_backend(result_backend)
    .with_middlewares(SimpleRetryMiddleware(default_retry_count=5))
    
)


@broker.on_event(TaskiqEvents.WORKER_STARTUP)
async def startup(state:TaskiqState) -> None:
    state.learning="Testing" # Tesing will remove later

    logger.info("TaskIQ broker is initializing! Running onstart hook...")
    await init_db()
    await init_redis()
    import modules.webhook.infrastructure.worker.clerk_event_task as clerk_event_task # noqa: F401
    import modules.notification.infrastructure.worker.notification_task as notification_task  # noqa: F401
    logger.info("TaskIQ broker initialized successfully...")

@broker.on_event(TaskiqEvents.WORKER_SHUTDOWN)
async def shutdown(state:TaskiqState) -> None:

    state.learning="" # Tesing will remove later

    logger.info("TaskIQ broker is shutting down! Running onshutdown hook...")
    await close_redis()
    await db.close()
    logger.info("TaskIQ broker shut down successfully...")