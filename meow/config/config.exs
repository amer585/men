import Config

config :meow,
  ecto_repos: [Meow.Repo]

# Instruct Ecto to use binary_id (UUID) by default for primary and foreign keys
config :meow, Meow.Repo,
  migration_primary_key: [name: :id, type: :binary_id],
  migration_foreign_key: [type: :binary_id]

# Configures the endpoint
config :meow, MeowWeb.Endpoint,
  url: [host: "localhost"],
  render_errors: [
    formats: [json: MeowWeb.ErrorJSON],
    layout: false
  ],
  pubsub_server: Meow.PubSub,
  live_view: [signing_salt: "some_signing_salt_meow_123456"]

# Configures Elixir's Logger
config :logger, :console,
  format: "$time $metadata[$level] $message\n",
  metadata: [:request_id]

# Use Jason for JSON parsing in Phoenix
config :phoenix, :json_library, Jason

import_config "#{config_env()}.exs"
