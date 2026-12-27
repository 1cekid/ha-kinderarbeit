"""Constants for the Kinderarbeit integration."""

DOMAIN = "kinderarbeit"
NAME = "Kinderarbeit"

CONF_CURRENCY_ICON = "currency_icon"
CONF_CURRENCY_NAME = "currency_name"
CONF_CURRENCY_SINGULAR = "currency_singular"
CONF_CURRENCY_SYMBOL = "currency_symbol"
CONF_PARENTS = "parents"
CONF_PARENTS_MISSED = "parents_missed"
CONF_PARENTS_NOTIFY = "parents_notify"
CONF_PHOTO_DAYS = "photo_days"
CONF_POOL_LIMIT = "pool_limit"
CONF_REMINDER = "reminder"

DEFAULT_CURRENCY_ICON = "mdi:star"
DEFAULT_CURRENCY_NAMES = {"de": "Punkte", "en": "Points"}
DEFAULT_CURRENCY_SINGULARS = {"Punkte": "Punkt", "Points": "Point"}
DEFAULT_PHOTO_DAYS = 7
DEFAULT_POOL_LIMIT = 2
DEFAULT_REMINDER = 30  # Minutes before the deadline

# Tells devices of children from the one of the integration.
MODEL_CHILD = "child"

SIGNAL_CHANGED = f"{DOMAIN}_changed"

ATTR_CHILD_ID = "child_id"
ATTR_CHILD_NAME = "child_name"

# Who did something, if it wasn't a user. A known automation has its entity id.
ACTOR_AUTOMATION = "automation"
ACTOR_TIME = "time"
