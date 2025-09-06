import {SNSNotificationService} from "@src/infrastructure/aws/sns/SNSNotificationService";
import {SNS} from "aws-sdk";
import {Appointment} from "@src/domain/entities/Appointment";
import {InsuredId} from "@src/domain/value-objects/InsuredId";
import {CountryISO} from "@src/domain/value-objects/CountryISO";
import {AppointmentStatus} from "@src/domain/value-objects/AppointmentStatus";
import {v4 as uuidv4} from "uuid"

describe("SNSNotificationService", () => {
    let snsMock: jest.Mocked<SNS>;
    let snsService: SNSNotificationService;

    beforeEach(() => {
        snsService = new SNSNotificationService();

        snsMock = new SNS() as jest.Mocked<SNS>;

        snsMock.publish = jest.fn().mockReturnValue({
            promise: jest.fn().mockRejectedValue(new Error("SNS Error"))
        }) as any;

        snsService = new SNSNotificationService(snsMock);
    })

    test("Debe manejar errores al publicar en SNS", async () => {
        const appointment = new Appointment({
            id: uuidv4(),
            insuredId: new InsuredId("00002"),
            scheduleId: 200,
            countryISO: new CountryISO("CL"),
            status: AppointmentStatus.PENDING,
            createdAt: new Date("2025-05-10T08:30:00Z"),
            updatedAt: new Date("2025-05-10T09:00:00Z"),
        });

        await expect(snsService.sendAppointmentNotification(appointment))
            .rejects.toThrow("Failed to send appointment notification.");

        expect(snsMock.publish).toHaveBeenCalledTimes(1);
    });
});
