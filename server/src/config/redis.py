from redis.asyncio import ConnectionPool, Redis

from config.settings import redis_config
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)

redis_pool: ConnectionPool | None = None
redis_sse_pool: ConnectionPool | None = None
redis_client: Redis | None = None
redis_sse_client: Redis | None = None


def _require_redis_url() -> str:
    url = redis_config.REDIS_URL
    if not url:
        raise RuntimeError("REDIS_URL is not set")
    return url


def _make_pool(max_connections: int) -> ConnectionPool:
    return ConnectionPool.from_url(
        _require_redis_url(),
        decode_responses=True,
        max_connections=max_connections,
    )


async def init_redis() -> None:
    global redis_pool, redis_client

    logger.info("Initializing Redis connection pool...")
    redis_pool = _make_pool(max_connections=20)
    redis_client = Redis(connection_pool=redis_pool)
    logger.info("Redis connection pool initialized successfully...")


async def init_redis_sse() -> None:
    global redis_sse_pool, redis_sse_client

    logger.info("Initializing Redis SSE connection pool...")
    redis_sse_pool = _make_pool(max_connections=10)
    redis_sse_client = Redis(connection_pool=redis_sse_pool)
    logger.info("Redis SSE connection pool initialized successfully...")


async def close_redis() -> None:
    global redis_pool, redis_sse_pool, redis_client, redis_sse_client

    if redis_client is not None:
        await redis_client.aclose()
        redis_client = None
        logger.info("Redis client closed successfully...")
    if redis_pool is not None:
        await redis_pool.aclose()
        redis_pool = None
        logger.info("Redis connection pool closed successfully...")

    if redis_sse_client is not None:
        await redis_sse_client.aclose()
        redis_sse_client = None
        logger.info("Redis SSE client closed successfully...")
    if redis_sse_pool is not None:
        await redis_sse_pool.aclose()
        redis_sse_pool = None
        logger.info("Redis SSE connection pool closed successfully...")


def get_redis() -> Redis:
    global redis_client
    if redis_client is None:
        from modules.webhook.domain.exceptions import RedisClientNotInitializedError

        raise RedisClientNotInitializedError()
    return redis_client


def get_redis_sse() -> Redis:
    global redis_sse_client
    if redis_sse_client is None:
        from modules.webhook.domain.exceptions import RedisClientNotInitializedError

        raise RedisClientNotInitializedError(
            message="Redis SSE client not initialized"
        )
    return redis_sse_client
