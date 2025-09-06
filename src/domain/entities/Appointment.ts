import {InsuredId} from '@src/domain/value-objects/InsuredId';
import {CountryISO} from '@src/domain/value-objects/CountryISO';
import {AppointmentStatus} from "@src/domain/value-objects/AppointmentStatus";


export interface AppointmentProps {
    id?: string;
    insuredId: InsuredId;
    scheduleId: number;
    countryISO?: CountryISO;
    status: AppointmentStatus;
    createdAt?: Date;
    updatedAt?: Date;
}

export class Appointment {
    readonly id?: string;
    readonly insuredId: InsuredId;
    readonly scheduleId: number;
    readonly countryISO: CountryISO | undefined;
    readonly status: AppointmentStatus;
    readonly createdAt: Date;
    readonly updatedAt: Date;

    constructor(props: AppointmentProps) {
        console.log("Appointment ===================", props);
        this.id = props.id;
        this.insuredId = props.insuredId;
        this.scheduleId = props.scheduleId;
        this.countryISO = props.countryISO;
        this.status = props.status;
        this.createdAt = props.createdAt || new Date();
        this.updatedAt = props.updatedAt || new Date();
    }

    withStatus(newStatus: AppointmentStatus): Appointment {
        if (!Object.values(AppointmentStatus).includes(newStatus)) {
            throw new Error(`Estado inválido: ${newStatus}`);
        }

        return new Appointment({
            id: this.id,
            insuredId: this.insuredId,
            scheduleId: this.scheduleId,
            countryISO: this.countryISO,
            status: newStatus,
            createdAt: this.createdAt,
            updatedAt: new Date()
        });
    }

    withUpdatedAt(newDate: Date): Appointment {
        return new Appointment({
            id: this.id,
            insuredId: this.insuredId,
            scheduleId: this.scheduleId,
            countryISO: this.countryISO,
            status: this.status,
            createdAt: this.createdAt,
            updatedAt: newDate
        });
    }

    complete(): Appointment {
        return this.withStatus(AppointmentStatus.COMPLETED);
    }
}