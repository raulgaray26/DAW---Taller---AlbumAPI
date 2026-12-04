import { MigrationInterface, QueryRunner } from "typeorm";

export class Inicial1796343002092 implements MigrationInterface {
    name = 'Inicial1796343002092'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."usuarios_rol_enum" AS ENUM('admin', 'usuario')`);
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" SERIAL NOT NULL, "nombre" character varying(80) NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, "rol" "public"."usuarios_rol_enum" NOT NULL DEFAULT 'usuario', "cradoEn" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "etiquetas" ("id" SERIAL NOT NULL, "texto" character varying(30) NOT NULL, CONSTRAINT "UQ_d1f8b68504707bf1429b1dd8b37" UNIQUE ("texto"), CONSTRAINT "PK_7ebf44885c27deb39c934e5560b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "fotos" ("id" SERIAL NOT NULL, "titulo" character varying(100) NOT NULL, "descripcion" text, "fotografo" text, "calificacion" real NOT NULL DEFAULT '0', "ruta" character varying NOT NULL, "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(), "albumId" integer, "autorId" integer, CONSTRAINT "PK_929dc0abc9924e9f2797dbca023" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "albumes" ("id" SERIAL NOT NULL, "nombre" character varying(80) NOT NULL, CONSTRAINT "UQ_cc6344095f82eeeda3b967f07fd" UNIQUE ("nombre"), CONSTRAINT "PK_a50a199bc857f1f3c006f8ce424" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "fotos_equipadas" ("foto_id" integer NOT NULL, "etiqueta_id" integer NOT NULL, CONSTRAINT "PK_94cfd73c4dbf7b8845f0583646f" PRIMARY KEY ("foto_id", "etiqueta_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_77698aa67e2e6ee4e23fa3ba24" ON "fotos_equipadas"  ("foto_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_f56f5b24cb7c208aa34b1a23b8" ON "fotos_equipadas"  ("etiqueta_id") `);
        await queryRunner.query(`ALTER TABLE "fotos" ADD CONSTRAINT "FK_4aa1fab6d9c1e8c40786b466e5d" FOREIGN KEY ("albumId") REFERENCES "albumes"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "fotos" ADD CONSTRAINT "FK_7247dbd22e9d5d63bcc2ac2ae71" FOREIGN KEY ("autorId") REFERENCES "usuarios"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "fotos_equipadas" ADD CONSTRAINT "FK_77698aa67e2e6ee4e23fa3ba246" FOREIGN KEY ("foto_id") REFERENCES "fotos"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "fotos_equipadas" ADD CONSTRAINT "FK_f56f5b24cb7c208aa34b1a23b87" FOREIGN KEY ("etiqueta_id") REFERENCES "etiquetas"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "fotos_equipadas" DROP CONSTRAINT "FK_f56f5b24cb7c208aa34b1a23b87"`);
        await queryRunner.query(`ALTER TABLE "fotos_equipadas" DROP CONSTRAINT "FK_77698aa67e2e6ee4e23fa3ba246"`);
        await queryRunner.query(`ALTER TABLE "fotos" DROP CONSTRAINT "FK_7247dbd22e9d5d63bcc2ac2ae71"`);
        await queryRunner.query(`ALTER TABLE "fotos" DROP CONSTRAINT "FK_4aa1fab6d9c1e8c40786b466e5d"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f56f5b24cb7c208aa34b1a23b8"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_77698aa67e2e6ee4e23fa3ba24"`);
        await queryRunner.query(`DROP TABLE "fotos_equipadas"`);
        await queryRunner.query(`DROP TABLE "albumes"`);
        await queryRunner.query(`DROP TABLE "fotos"`);
        await queryRunner.query(`DROP TABLE "etiquetas"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
        await queryRunner.query(`DROP TYPE "public"."usuarios_rol_enum"`);
    }

}
