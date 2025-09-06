import {Router} from "@src/infrastructure/http/routes/routes";
import {APIGatewayProxyEvent} from "aws-lambda";
import {appointmentController} from "@src/infrastructure/config/DependencyInjection";

describe("Manejo de rutas no definidas en Router", () => {
    let router: Router;

    beforeEach(() => {
        router = new Router();
    });

    test("Debe devolver 404 para una ruta no definida", async () => {
        const event = {
            httpMethod: "GET",
            path: "/unknown-route",
            resource: "/unknown-route",
        } as APIGatewayProxyEvent;

        const response = await router.route(event);

        expect(response.statusCode).toBe(404);
        expect(response.body).toEqual(JSON.stringify({
            message: 'Not Found',
            path: "/unknown-route",
            method: "GET"
        }));
    });

    test("Debe enrutar correctamente la solicitud de creación", async () => {
        const event: APIGatewayProxyEvent = {
            body: JSON.stringify({
                insuredId: "00002",
                scheduleId: 200,
                countryISO: "CL"
            }),
            headers: {},
            multiValueHeaders: {},
            httpMethod: "POST",
            isBase64Encoded: false,
            path: "/appointments",
            pathParameters: null,
            queryStringParameters: null,
            multiValueQueryStringParameters: null,
            stageVariables: null,
            requestContext: {} as any,
            resource: "/appointments"
        };

        const response = await router.route(event);

        expect(response).toBeDefined();
        expect(response.statusCode).toBe(202);
        expect(response.body).toContain("Appointment scheduling is in progress");
    });

    test("Debe enrutar correctamente la solicitud GET /appointments/{insuredId}", async () => {
        const event = {
            httpMethod: "GET",
            resource: "/appointments/{insuredId}",
            pathParameters: { insuredId: "00002" }
        } as unknown as APIGatewayProxyEvent;

        const response = await router.route(event);

        expect(response.statusCode).toBe(200);
        const responseBody = JSON.parse(response.body);
        expect(responseBody).toHaveProperty("appointments");
        expect(Array.isArray(responseBody.appointments)).toBeTruthy();
    });
});
