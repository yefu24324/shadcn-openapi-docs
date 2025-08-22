import type { OpenAPIV3_1 } from "openapi-types";

export function generateJavaScriptExample(operation: OpenAPIV3_1.OperationObject): string {
  return `fetch('/api/endpoint', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  })
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));`;
}

export function generateCurlExample(operation: OpenAPIV3_1.OperationObject): string {
  return `curl -X GET \\
    'https://api.example.com/endpoint' \\
    -H 'Content-Type: application/json'`;
}
