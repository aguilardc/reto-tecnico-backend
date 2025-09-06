import swaggerJSDoc from "swagger-jsdoc";
import path from "path";

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Appointment API",
            version: "1.0.0",
            description: "API para gestionar citas en Serverless con AWS Lambda",
        },
        servers: [
            {
                url: "https://0fcypvytpa.execute-api.us-east-1.amazonaws.com/dev",
                description: "API en AWS API Gateway",
            },
        ],
    },
    apis: [path.join(__dirname, "../infrastructure/http/controllers/*.ts")],
};

// Exporta la especificación generada
export const swaggerSpec = swaggerJSDoc(options);
