import Config

# config/runtime.exs
# This file is executed after compilation in all environments.

if System.get_env("RELEASE_NAME") do
  config :meow, MeowWeb.Endpoint, server: true
end

if config_env() == :prod do
  database_url =
    System.get_env("DATABASE_URL") ||
      raise """
      Environment variable DATABASE_URL is missing.
      For example: libsql://meow-amer.aws-eu-west-1.turso.io?auth_token=TOKEN
      """

  # Secure parsing of Turso's libsql:// URL structure
  # Parses URL schemes like libsql://host.io?auth_token=SOME_TOKEN
  uri = URI.parse(database_url)
  query_params = if uri.query, do: URI.decode_query(uri.query), else: %{}
  auth_token = Map.get(query_params, "auth_token") || System.get_env("TURSO_AUTH_TOKEN")

  # Extract the clean base url (without the query string containing token)
  clean_url = %{uri | query: nil} |> URI.to_string()

  config :meow, Meow.Repo,
    adapter: Ecto.Adapters.LibSql,
    url: clean_url,
    auth_token: auth_token,
    pool_size: String.to_integer(System.get_env("POOL_SIZE") || "10")

  secret_key_base =
    System.get_env("SECRET_KEY_BASE") ||
      raise """
      Environment variable SECRET_KEY_BASE is missing.
      """

  host = System.get_env("PHX_HOST") || "meow.gigalixirapp.com"
  port = String.to_integer(System.get_env("PORT") || "4000")

  config :meow, MeowWeb.Endpoint,
    url: [host: host, port: 443, scheme: "https"],
    http: [
      ip: {0, 0, 0, 0, 0, 0, 0, 0},
      port: port
    ],
    secret_key_base: secret_key_base
end
