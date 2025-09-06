import {CreateAppointment} from "@src/application/use-cases/CreateAppointment";
import {AppointmentService} from "@src/domain/interfaces/services/AppointmentService";
import {Appointment} from "@src/domain/entities/Appointment";
import {InsuredId} from "@src/domain/value-objects/InsuredId";
import {CountryISO} from "@src/domain/value-objects/CountryISO";
import {AppointmentStatus} from "@src/domain/value-objects/AppointmentStatus";

describe("CreateAppointment Use Case", () => {
    let createAppointment: CreateAppointment;
    let appointmentServiceMock: jest.Mocked<AppointmentService>;

    beforeEach(() => {
        appointmentServiceMock = {
            processAppointment: jest.fn().mockResolvedValue(undefined),
        } as jest.Mocked<AppointmentService>;
        createAppointment = new CreateAppointment(appointmentServiceMock);
    });

    test("Debe crear una cita y guardarla en DynamoDB", async () => {
        await expect(
            createAppointment.execute({
                insuredId: "12345",
                scheduleId: 100,
                countryISO: "PE"
            })
        ).resolves.not.toThrow();

        expect(appointmentServiceMock.processAppointment).toHaveBeenCalledTimes(1);
        expect(appointmentServiceMock.processAppointment).toHaveBeenCalledWith(
            expect.any(Appointment)
        );
    });

    test("Debe lanzar un error si falta algún campo obligatorio", async () => {
        await expect(
            createAppointment.execute({
                insuredId: "",
                scheduleId: 100,
                countryISO: "AR"
            })
        ).rejects.toThrow(/Invalid insured ID|Invalid country ISO/);
    });

    test("Debe lanzar un error si se intenta cambiar el estado a uno inválido", async () => {
        const appointment = new Appointment({
            id: "123",
            insuredId: new InsuredId("12345"),
            scheduleId: 100,
            countryISO: new CountryISO("PE"),
            status: AppointmentStatus.PENDING
        });
        const INVALID_STATUS = "INVALID_STATUS";
        expect(() => appointment.withStatus(INVALID_STATUS as any)).toThrow(`Estado inválido: ${INVALID_STATUS}`);
    });
});
