/*========================================================================================================================================================
                                                SCHEMAS DE ZOD PARA CADA TOOL
==============================================================================================================================================================*/
import { z } from "zod";

//==================================================================================================
//                                  VALIDACIONES COMPARTIDAS
//==================================================================================================

const ownerSchema = z
    .string()
    .trim()
    .min(1, "El propietario es obligatorio")
    .max(39, "El propietario no puede superar 39 caracteres")
    .regex(/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/, "El propietario contiene caracteres no permitidos");


const repositoryNameSchema = z
    .string()
    .trim()
    .min(1, "El repositorio es obligatorio")
    .max(100, "El repositorio no puede superar 100 caracteres");


const newRepositoryNameSchema = z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100, "El nombre no puede superar 100 caracteres")
    .regex(/^[a-zA-Z0-9-]+$/, "Solo se permiten letras, números y guiones");