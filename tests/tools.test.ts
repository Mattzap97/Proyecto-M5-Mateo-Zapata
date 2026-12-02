/*====================================================================================================================================================
                                            TESTS DE VALIDACIÓN DE SCHEMAS
======================================================================================================================================================*/

import { describe, it, expect } from "vitest";

import {
    createRepositoryInputSchema,
    createIssueInputSchema,
    listRepositoriesInputSchema,
    createCommitInputSchema,
    listIssuesInputSchema,
    createRepositoryOutputSchema

} from "../src/schemas/schemas";


//==================================== TEST PARA CREATE REPOSITORY ======================================

describe("createRepositoryInputSchema", () => {

    it("Debe aceptar un repositorio válido", () => {
        const result = createRepositoryInputSchema.safeParse({
            name: "Mi repositorio",
            description: "Proyecto de prueba"
        });

        expect(result.success).toBe(true);
    });


    it("Debe rechazar nombres con caracteres no permitidos", () => {
        const result = createRepositoryInputSchema.safeParse({
            name: "Mi_repositorio!",
            description: "Proyecto de prueba"
        });

        expect(result.success).toBe(false);
    });

});



