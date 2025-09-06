import {CompleteAppointment} from "@src/application/use-cases/CompleteAppointment";
import {DynamoDBAppointmentRepository} from "@src/infrastructure/aws/dynamodb/DynamoDBAppointmentRepository";

jest.mock("@src/infrastructure/aws/dynamodb/DynamoDBAppointmentRepository");

describe("CompleteAppointment Use Case", () => {
    let completeAppointment: CompleteAppointment;
    let repositoryMock: jest.Mocked<DynamoDBAppointmentRepository>;

    beforeEach(() => {
        repositoryMock = new DynamoDBAppointmentRepository() as jest.Mocked<DynamoDBAppointmentRepository>;
        completeAppointment = new CompleteAppointment(repositoryMock);
    });

    test("Debe lanzar un error si la cita no existe", async () => {
        repositoryMock.findById.mockResolvedValueOnce(null);
        const request = {appointmentId: "c712cff5-7c6c-2af0-a881-2afdbd120c63"};
        await expect(completeAppointment.execute(request)).rejects.toThrow(`Appointment with id ${request.appointmentId} not found`);
    });
});
