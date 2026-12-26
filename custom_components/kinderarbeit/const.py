"""Constants for the Kinderarbeit integration."""

DOMAIN = "kinderarbeit"
NAME = "Kinderarbeit"

CONF_CURRENCY_ICON = "currency_icon"
CONF_CURRENCY_NAME = "currency_name"
CONF_PARENTS = "parents"
CONF_POOL_LIMIT = "pool_limit"
CONF_TTS_ENGINE = "tts_engine"
CONF_APPROVAL_TIMEOUT = "approval_timeout"

DEFAULT_CURRENCY_ICON = "mdi:star"
DEFAULT_CURRENCY_NAMES = {"de": "Punkte", "en": "Points"}
DEFAULT_POOL_LIMIT = 2
DEFAULT_APPROVAL_TIMEOUT = 15  # Minutes

SIGNAL_CHANGED = f"{DOMAIN}_changed"

ATTR_CHILD_ID = "child_id"
ATTR_CHILD_NAME = "child_name"

# Who did something, if it wasn't a user. A known automation has its entity id.
ACTOR_AUTOMATION = "automation"
ACTOR_TIME = "time"
