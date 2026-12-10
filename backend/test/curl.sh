# POST Crear
persona=$(curl -s -X POST http://localhost:3000/persona \
  -H "Content-Type: application/json" \
  -d '{
    "nombres": "Ana",
    "apellidos": "Perez",
    "identificacion": "1720856433",
    "correo": "ana.prueba@example.com",
    "telefono": "0991234567"
  }')

echo "$persona" | jq .

# GET Listar
curl -s http://localhost:3000/persona | jq .

# GET UUID
persona=$(curl -s http://localhost:3000/persona)

id=$(echo "$persona" | jq -r \
  '.[] | select(.identificacion == "1720856433") | .id_persona')

echo "UUID: $id"

curl -s "http://localhost:3000/persona/$id" | jq .

# PATCH Actualizar
curl -s -X PATCH "http://localhost:3000/persona/$id" \
  -H "Content-Type: application/json" \
  -d '{
    "telefono": "0989898980"
  }' | jq .

curl -s "http://localhost:3000/persona/$id" | jq .

# DELETE Persona
curl -s -X DELETE "http://localhost:3000/persona/$id"

echo

curl -s -o /tmp/persona_error.json \
  -w "Código HTTP: %{http_code}\n" \
  "http://localhost:3000/persona/$id"

echo "Detalle:"
jq . /tmp/persona_error.json

# Validate
curl -s -X POST http://localhost:3000/persona \
  -H "Content-Type: application/json" \
  -d '{
    "nombres": "Carlos",
    "apellidos": "Lopez",
    "identificacion": "PRUEBA-002",
    "correo": "correo-invalido"
  }' \
  -w "\nCódigo HTTP: %{http_code}\n"
