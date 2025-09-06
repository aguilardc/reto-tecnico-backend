import {handler} from "@src/infrastructure/aws/lambdas/appointment";
import {APIGatewayProxyEvent, SQSEvent} from "aws-lambda";
import AWS from "aws-sdk";

AWS.config.update({ region: "us-east-1" });
describe("Lambda appointment - Pruebas de Integración", () => {
    let apiEvent: APIGatewayProxyEvent;
    let sqsEvent: SQSEvent;

    beforeEach(() => {
        apiEvent = {
            httpMethod: "POST",
            path: "/appointments",
            body: JSON.stringify({
                insuredId: "00001",
                scheduleId: 200,
                countryISO: "CL"
            }),
        } as unknown as APIGatewayProxyEvent;

        sqsEvent = {
            Records: [
                {
                    body: JSON.stringify({
                        appointmentId: "0a372746-3c89-4a4a-871a-cc38763de53d",
                        status: "completed"
                    }),
                },
            ],
        } as unknown as SQSEvent;
    });

    test("Debe manejar un evento HTTP y delegarlo al controlador", async () => {
        const response = await handler(apiEvent);

        expect(response).toBeDefined();
        expect(response?.statusCode).toBe(202);
        expect(response?.body).toBeDefined();
    });

    test("Debe recibir un mensaje de SQS y actualizar la cita", async () => {
        await expect(handler(sqsEvent)).resolves.not.toThrow();
    });

    test("Debe lanzar un error si recibe un evento desconocido", async () => {
        await expect(handler({} as any)).rejects.toThrow("Unsupported event type");
    });
});
