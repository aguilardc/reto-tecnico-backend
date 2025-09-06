import {DynamoDBAppointmentRepository} from "@src/infrastructure/aws/dynamodb/DynamoDBAppointmentRepository";
import {GetAppointmentsByInsuredId} from "@src/application/use-cases/GetAppointmentsByInsuredId";
import {InsuredId} from "@src/domain/value-objects/InsuredId";
import {AppointmentStatus} from "@src/domain/value-objects/AppointmentStatus";
import {Appointment} from "@src/domain/entities/Appointment";
import {CountryISO} from "@src/domain/value-objects/CountryISO";

jest.mock("@src/infrastructure/aws/dynamodb/DynamoDBAppointmentRepository");

describe("GetAppointmentsByInsuredId Use Case", () => {
    let repositoryMock: jest.Mocked<DynamoDBAppointmentRepository>;
    let getAppointments: GetAppointmentsByInsuredId;

    beforeEach(() => {
        repositoryMock = new DynamoDBAppointmentRepository() as jest.Mocked<DynamoDBAppointmentRepository>;
        getAppointments = new GetAppointmentsByInsuredId(repositoryMock);
    })

    test("Debe devolver una lista vacía si el usuario no tiene citas", async () => {
        repositoryMock.findByInsuredId.mockResolvedValueOnce([]);

        const response = await getAppointments.execute("01234");

        expect(response).toEqual([]);
        expect(repositoryMock.findByInsuredId).toHaveBeenCalledWith(new InsuredId("01234"))
    });

    test("Debe devolver una lista de citas si el usuario tiene citas registradas", async () => {
        const existingAppointments: Appointment[] = [
            new Appointment({
                id: "e592af02-f906-425f-8eb2-f94310bac4e9",
                insuredId: new InsuredId("00002"),
                scheduleId: 200,
                countryISO: new CountryISO("CL"),
                status: AppointmentStatus.COMPLETED,
                createdAt: new Date("2025-04-01T10:00:00Z"),
                updatedAt: new Date("2025-04-01T12:00:00Z"),
            }),
            new Appointment({
                id: "b4ec809c-223c-46b3-b609-da6ae1499c5c",
                insuredId: new InsuredId("00002"),
                scheduleId: 201,
                countryISO: new CountryISO("CL"),
                status: AppointmentStatus.PENDING,
                createdAt: new Date("2025-04-02T08:30:00Z"),
                updatedAt: new Date("2025-04-02T09:00:00Z"),
            }),
        ];

        repositoryMock.findByInsuredId.mockResolvedValueOnce(existingAppointments);

        const response = await getAppointments.execute("00002");

        expect(response).toHaveLength(2);
        expect(response).toEqual(existingAppointments);
        expect(repositoryMock.findByInsuredId).toHaveBeenCalledWith(new InsuredId("00002"));
    })
});
