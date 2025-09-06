import {APIGatewayProxyEvent, APIGatewayProxyHandler, APIGatewayProxyResult} from "aws-lambda";
import swaggerDocument from "@src/documentation/swagger.json";
import {SwaggerUIBundle} from "swagger-ui-dist";

export const handler: APIGatewayProxyHandler = async (_event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Swagger Docs</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css" />
    </head>
    <body>
        <div id="swagger-ui"></div>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-bundle.min.js"></script>
        <script>
            window.onload = function() {
                const spec = ${JSON.stringify(swaggerDocument)};
                SwaggerUIBundle({
                    spec: spec,
                    dom_id: '#swagger-ui'
                });
            };
        </script>
    </body>
    </html>`;
    return {
        statusCode: 200,
        headers: {"Content-Type": "text/html"},
        body: html,
    };
};
