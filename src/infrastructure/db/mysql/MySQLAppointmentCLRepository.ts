import mysql from 'mysql2/promise';
import {Appointment} from '@src/domain/entities/Appointment';
import {AppointmentRepositoryMySQL} from '@src/domain/interfaces/repositories/AppointmentRepositoryMySQL';

let pool: mysql.Pool | null = null;

export class MySQLAppointmentCLRepository implements AppointmentRepositoryMySQL {
    private getPool(): mysql.Pool {
        if (!pool) {
            pool = mysql.createPool({
                host: process.env.MYSQL_CL_HOST,
                user: process.env.MYSQL_CL_USER,
                password: process.env.MYSQL_CL_PASSWORD,
                database: process.env.MYSQL_CL_DATABASE,
                waitForConnections: true,
                connectionLimit: 5,
                queueLimit: 0
            });
        }
        return pool;
    }

    async save(appointment: Appointment): Promise<void> {
        const connection = await this.getPool().getConnection();

        try {
            await connection.beginTransaction();

            await connection.execute(
                `INSERT INTO appointments (uuid, insured_id, schedule_id, status, created_at, updated_at)
                 VALUES (?, ?, ?, ?, NOW(), NOW())`,
                [
                    appointment.id,
                    String(appointment.insuredId),
                    appointment.scheduleId,
                    appointment.status
                ]
            );

            await connection.commit();
        } catch (error) {
            await connection.rollback();
            console.error("Error inserting appointment:", error);
            throw new Error(`Database CHILE Error: ${error}`);
        } finally {
            connection.release();
        }
    }
}