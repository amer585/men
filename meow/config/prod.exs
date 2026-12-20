import Config

# Do not print debug messages in production
config :logger, level: :info

config :meow, MeowWeb.Endpoint,
  cache_static_manifest: "priv/static/cache_manifest.json"
