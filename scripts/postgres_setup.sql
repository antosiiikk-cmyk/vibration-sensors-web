

ALTER DATABASE vibration_sensors OWNER TO appuser;
GRANT CONNECT, TEMPORARY ON DATABASE vibration_sensors TO appuser;

GRANT USAGE, CREATE ON SCHEMA public TO appuser;
