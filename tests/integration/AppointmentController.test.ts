import {AppointmentController} from "@src/infrastructure/http/controllers/AppointmentController";
import {CreateAppointment} from "@src/application/use-cases/CreateAppointment";
import {GetAppointmentsByInsuredId} from "@src/application/use-cases/GetAppointmentsByInsuredId";
import {Appointment} from "@src/domain/entities/Appointment";
import {InsuredId} from "@src/domain/value-objects/InsuredId";
import {CountryISO} from "@src/domain/value-objects/CountryISO";
import {AppointmentStatus} from "@src/domain/value-objects/AppointmentStatus";
import {APIGatewayProxyEvent} from "aws-lambda";
import {appointmentService} from "@src/infrastructure/config/DependencyInjection";
import {AppointmentRepositoryDynamo} from "@src/domain/interfaces/repositories/AppointmentRepositoryDynamo";
import {DynamoDBAppointmentRepository} from "@src/infrastructure/aws/dynamodb/DynamoDBAppointmentRepository";

describe("AppointmentController", () => {
    let controller: AppointmentController;
    let appointmentRepository: DynamoDBAppointmentRepository;
    let createAppointment: CreateAppointment;
    let getAppointmentsByInsuredId: GetAppointmentsByInsuredId;

    beforeAll(async () => {
        appointmentRepository = new DynamoDBAppointmentRepository();
        createAppointment = new CreateAppointment(appointmentService);
        getAppointmentsByInsuredId = new GetAppointmentsByInsuredId(appointmentRepository);
        controller = new AppointmentController(createAppointment, getAppointmentsByInsuredId);
    });

    test("Debe crear una cita y devolver 202", async () => {
        const event = {
            body: JSON.stringify({
                insuredId: "00002",
                scheduleId: 200,
                countryISO: "CL"
            }),
        } as any;

        const response = await controller.create(event);

        expect(response.statusCode).toBe(202);
        expect(JSON.parse(response.body)).toHaveProperty("appointmentId");
    });

    test("Debe obtener citas por insuredId y devolver 200", async () => {
        await appointmentRepository.save(new Appointment({
            id: "0a372746-3c89-4a4a-871a-cc38763de53d",
            insuredId: new InsuredId("00002"),
            scheduleId: 200,
            countryISO: new CountryISO("CL"),
            status: AppointmentStatus.COMPLETED,
            createdAt: new Date("2025-04-01T10:00:00Z"),
            updatedAt: new Date("2025-04-01T12:00:00Z")
        }));

        const event: APIGatewayProxyEvent = {
            body: null,
            headers: {},
            multiValueHeaders: {},
            httpMethod: "GET",
            isBase64Encoded: false,
            path: "/appointments/{insuredId}",
            pathParameters: {insuredId: "00002"},
            queryStringParameters: null,
            multiValueQueryStringParameters: null,
            stageVariables: null,
            requestContext: {} as any,
            resource: "/appointments/{insuredId}"
        };
        const response = await controller.getByInsuredId(event);

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.appointments[0].insuredId).toBe("00002");
    });

    test("Debe devolver 400 si los datos de entrada son inválidos", async () => {
        const event = {body: JSON.stringify({})} as any;

        const response = await controller.create(event);

        expect(response.statusCode).toBe(400);
    });

    test("Debe devolver 400 si faltan datos obligatorios", async () => {
        const event = {body: JSON.stringify({})} as APIGatewayProxyEvent;

        const response = await controller.create(event);

        expect(response.statusCode).toBe(400);
        expect(response.body).toContain("Missing required fields: insuredId, scheduleId, or countryISO");
    });

    test("Debe devolver 500 si ocurre un error interno", async () => {
        jest.spyOn(controller["createAppointment"], "execute").mockRejectedValue(new Error("Error en DynamoDB"));
        const event: APIGatewayProxyEvent = {
            body: JSON.stringify({
                insuredId: "00001",
                scheduleId: 100,
                countryISO: "PE",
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

        const response = await controller.create(event);

        expect(response.statusCode).toBe(500);
        expect(response.body).toContain("Error en DynamoDB");
    });
});
