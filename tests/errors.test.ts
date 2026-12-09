/*========================================================================================================================================================================
                                        TESTS DE TRANSFORMACIÓN DE ERRORES
==========================================================================================================================================================================*/
import { describe, it, expect } from "vitest";
import { z } from "zod";
import { AppError, toErrorOutput } from "../src/errors";


//=============================== TEST PARA APP ERROR =======================================

describe("AppError", () => {

    it("Debe conservar el código y el mensaje de error personalizado", () => {

        const error = new AppError(
            "NOT_FOUND",
            "El repositorio no fue encontrado",
            {
                hint: "Comprueba el propietario y el repositorio"
            }
        );

        const result = toErrorOutput(error);


        expect(result.ok).toBe(false);
        expect(result.error.code).toBe("NOT_FOUND");
        expect(result.error.message).toBe("El repositorio no fue encontrado");
        expect(result.error.hint).toBe("Comprueba el propietario y el repositorio");


    });

});



//=================================== TEST PARA ERROR 404 =============================================

describe("GitHub Error", () => {

    it("Debe transformar un error 404 en un mensaje comprensible", () => {

        const result = toErrorOutput({
            status: 404,
            message: "Not found"
        });


        expect(result.ok).toBe(false);
        expect(result.error.code).toBe("NOT_FOUND");
        expect(result.error.message).toBe("El recurso solicitado no fue encontrado")

    });

});



//=============================== TEST PARA VALIDACIÓN ZOD ======================================

describe("Zod Validation Error", () => {

    it("Debe transformar errores de validación en detalles comprensibles", () => {

        const validation = z.object({
            name: z.string()
        }).safeParse({
            name: 123
        });

        if (validation.success) {
            throw new Error("Se esperaba un valor de validación");
        }


        const result = toErrorOutput(validation.error);

        expect(result.ok).toBe(false);
        expect(result.error.code).toBe("VALIDATION_ERROR");
        expect(result.error.details?.[0].path).toBe("name");

    });


});
