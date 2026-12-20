import Config

config :meow, Meow.Repo,
  adapter: Ecto.Adapters.LibSql,
  url: System.fetch_env!("TURSO_URL"),
  auth_token: System.fetch_env!("TURSO_AUTH_TOKEN"),
  show_sensitive_data_on_connection_error: false,
  pool_size: 10

config :meow, MeowWeb.Endpoint,
  http: [port: 4000],
  debug_errors: true,
  code_reloader: true,
  check_origin: false
