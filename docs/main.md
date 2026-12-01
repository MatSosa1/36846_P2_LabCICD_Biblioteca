---
author: Mateo Sosa
nrc: 36846
assignment: Construcción y Evolución del Software

---

# Asignación

En base a la guía de laboratorio completar:

- Archivo `persona.service.spec.ts` con los diez casos de prueba implementados, aplicando el patrón AAA y el aislamiento del repositorio mediante mocks (mostrar en clase).
- Evidencia de ejecución exitosa de la suite de pruebas unitarias mediante Jest (mostrar en clase).
- Matriz de los diez casos de prueba (C01–C10), indicando método, escenario, mocks, resultado esperado y aserciones principales.
- Reporte comparativo de cobertura inicial (C01, C06) y final de PersonaService, incluyendo sentencias, ramas, funciones, líneas e interpretación de los resultados (mostrar en clase).
- Evidencia de detección de una regresión mediante la introducción de 3 defectos controlados, identificación de las pruebas fallidas, explicación de sus causas y restauración del código original.
- Registro del uso de Codex, incluyendo prompts, respuestas obtenidas y justificación de al menos dos decisiones técnicas o correcciones realizadas.
- Evidencia del commit

# Desarrollo

## Archivo `persona.service.spec.ts`

```ts

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { PersonaService } from './persona.service.js';
import { Persona } from './entities/persona.entity.js';

describe('PersonaService', () => {
  let service: PersonaService;

  const mockPersonaRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOneBy: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        {
          provide: getRepositoryToken(Persona),
          useValue: mockPersonaRepository,
        },
      ],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // LAB2: Pruebas Unitarias

  it('C01: crea y guarda una persona', async () => {
    // ARRANG
    const datosPersona = {
      nombres: 'Mateo',
      apellidos: 'Sosa',
      identificacion: '1234567890',
      correo: 'mateo@sosa.com',
      telefono: '0987654321',
      estado: true
    };

    const persona = {
      id_persona: 'uuid-123',
      ...datosPersona,
      estado: true,
    };

    mockPersonaRepository.create.mockReturnValue(persona);
    mockPersonaRepository.save.mockResolvedValue(persona);

    // ACT
    const resultado = await service.create(datosPersona);

    // ASSERT
    expect(mockPersonaRepository.create).toHaveBeenCalledWith(datosPersona);
    expect(mockPersonaRepository.save).toHaveBeenCalledWith(persona);
    expect(resultado).toEqual(persona);
  });

  it('C02: crea y guarda una persona sin telefono', async () => {
    // ARRANG
    const datosPersona = {
      nombres: 'Mateo',
      apellidos: 'Sosa',
      identificacion: '1234567890',
      correo: 'mateo@sosa.com',
      telefono: '',
      estado: true
    };

    const persona = {
      id_persona: 'uuid-456',
      ...datosPersona,
      estado: true,
    };

    mockPersonaRepository.create.mockReturnValue(persona);
    mockPersonaRepository.save.mockResolvedValue(persona);

    // ACT
    const resultado = await service.create(datosPersona);

    // ASSERT
    expect(mockPersonaRepository.create).toHaveBeenCalledWith(datosPersona);
    expect(mockPersonaRepository.save).toHaveBeenCalledWith(persona);
    expect(resultado.telefono).toBe('');
  });

  it('C03: asigna automáticamente el uuid', async () => {
    // ARRANG
    const datosPersona = {
      nombres: 'Mateo',
      apellidos: 'Sosa',
      identificacion: '1234567890',
      correo: 'mateo@sosa.com',
      telefono: '0987654321',
      estado: true
    };

    const persona = {
      id_persona: 'uuid-generado',
      ...datosPersona,
      estado: true,
    };

    mockPersonaRepository.create.mockReturnValue(persona);
    mockPersonaRepository.save.mockResolvedValue(persona);

    // ACT
    const resultado = await service.create(datosPersona);

    // ASSERT
    expect(resultado.id_persona).toBeDefined();
    expect(resultado.id_persona).toBe('uuid-generado');
  });

  it('C04: obtén todas las personas registradas', async () => {
    // ARRANG
    const personas = [
      {
        nombres: 'Mateo',
        apellidos: 'Sosa',
        identificacion: '1234567890',
        correo: 'mateo@sosa.com',
        telefono: '0987654321',
        estado: true
      },
      {
        id_persona: 'uuid-456',
        nombres: 'Marcos',
        apellidos: 'Escobar',
        identificacion: '0987654321',
        correo: 'marcos@escobar.com',
        telefono: '',
        estado: true,
      },
    ];

    mockPersonaRepository.find.mockResolvedValue(personas);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(mockPersonaRepository.find).toHaveBeenCalled();
    expect(resultado).toEqual(personas);
    expect(resultado).toHaveLength(2);
  });

  it('C05: obtén una persona por su UUID', async () => {
    // ARRANG
    const id = 'uuid-123';

    const persona = {
      nombres: 'Mateo',
      apellidos: 'Sosa',
      identificacion: '1234567890',
      correo: 'mateo@sosa.com',
      telefono: '0987654321',
      estado: true
    };

    mockPersonaRepository.findOneBy.mockResolvedValue(persona);

    // ACT
    const resultado = await service.findOne(id);

    // ASSERT
    expect(mockPersonaRepository.findOneBy).toHaveBeenCalledWith({
      id_persona: id,
    });
    expect(resultado).toEqual(persona);
  });

  it('C06: rechaza un ID que no existe', async () => {
    // ARRANG
    const id = 'uuid-inexistente';

    mockPersonaRepository.findOneBy.mockResolvedValue(null);

    // ACT
    // ASSERT
    await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
    await expect(service.findOne(id)).rejects.toThrow(
      `Persona with ID ${id} not found`,
    );
  });

  it('C07: actualiza correctamente los datos de una persona', async () => {
    // ARRANG
    const id = 'uuid-123';

    const persona = {
      nombres: 'Mateo',
      apellidos: 'Sosa',
      identificacion: '1234567890',
      correo: 'mateo@sosa.com',
      telefono: '0987654321',
      estado: true
    };

    const datosActualizados = {
      nombres: 'Diego Flores',
      correo: 'diego@flores.com',
    };

    const personaActualizada = {
      ...persona,
      ...datosActualizados,
    };

    mockPersonaRepository.findOneBy.mockResolvedValue(persona);
    mockPersonaRepository.save.mockResolvedValue(personaActualizada);

    // ACT
    const resultado = await service.update(id, datosActualizados);

    // ASSERT
    expect(mockPersonaRepository.findOneBy).toHaveBeenCalledWith({
      id_persona: id,
    });
    expect(mockPersonaRepository.save).toHaveBeenCalledWith(persona);
    expect(resultado).toEqual(personaActualizada);
  });

  it('C08: elimina una persona existente', async () => {
    // ARRANG
    const id = 'uuid-123';

    const persona = {
      id_persona: id,
      nombres: 'Mateo',
      apellidos: 'Sosa',
      identificacion: '1234567890',
      correo: 'mateo@sosa.com',
      telefono: '0987654321',
      estado: true
    };

    mockPersonaRepository.findOneBy.mockResolvedValue(persona);
    mockPersonaRepository.remove.mockResolvedValue(persona);

    // ACT
    const resultado = await service.remove(id);

    // ASSERT
    expect(mockPersonaRepository.findOneBy).toHaveBeenCalledWith({
      id_persona: id,
    });
    expect(mockPersonaRepository.remove).toHaveBeenCalledWith(persona);
    expect(resultado).toBeUndefined();
  });

  it('C09: no registra dos personas con la misma identificación', async () => {
    // ARRANG
    const datosPersona = {
      nombres: 'Mateo',
      apellidos: 'Sosa',
      identificacion: '1234567890',
      correo: 'mateo@sosa.com',
      telefono: '0987654321',
      estado: true
    };

    mockPersonaRepository.create.mockReturnValue(datosPersona);
    mockPersonaRepository.save.mockRejectedValue(
      new Error('Duplicate entry'),
    );

    // ACT
    // ASSERT
    await expect(service.create(datosPersona)).rejects.toThrow(
      'Duplicate entry',
    );

    expect(mockPersonaRepository.create).toHaveBeenCalledWith(datosPersona);
    expect(mockPersonaRepository.save).toHaveBeenCalled();
  });

  it('C10: devuelve un error al buscar, actualizar o eliminar una persona inexistente', async () => {
    // ARRANG
    const id = 'uuid-inexistente';

    mockPersonaRepository.findOneBy.mockResolvedValue(null);

    // ACT
    // ASSERT
    await expect(service.findOne(id)).rejects.toThrow(NotFoundException);

    await expect(
      service.update(id, { nombres: 'Nuevo nombre' }),
    ).rejects.toThrow(NotFoundException);

    await expect(service.remove(id)).rejects.toThrow(NotFoundException);

    expect(mockPersonaRepository.save).not.toHaveBeenCalled();
    expect(mockPersonaRepository.remove).not.toHaveBeenCalled();
  });
});

```

## Evidencia Ejecución

![Ejecución de Pruebas sobre Servicio Persona](./img/test_result.png)

## Matriz Casos de Prueba

| Caso | Método | Escenario | Mock | Aserción |
| -- | --- | -------- | -------- | -------- |
| C01 | create | Crea y guarda una persona | create devuelve entidad; save resuelve | Repo.create y save llamados; retorno Persona | 
| C02 | create | Crea y guarda una persona sin telefono | create devuelve entidad; save cierra sin teléfono | create, save, telefono toBe empty |
| C03 | create | Asigna automáticamente el uuid | create devuelve entidad; save guarda con uuid autogenerado | `id_persona` definido |
| C04 | findAll | Obtén todas las personas registradas | find busca las entidades | find llamado, resultado igual a las personas definidas, longitud de resultado igual a las personas definidas |
| C05 | findOne | Obtén una persona por su UUID | findOne llamado con un id | resultado igual a persona definida |
| C06 | findOne | Rechaza un ID que no existe | findOne sin personas | excepción NotFoundException, mensaje de excepción |
| C07 | update | Actualiza correctamente los datos de una persona | findOne con persona, save con persona actualizada | findOne llamado con un id, save con persona, resultado igual a persona actualizada |
| C08 | remove | Elimina una persona existente | findOne con persona, remove persona | findOne llamado con id, remove una persona, resultado indefinido |
| C09 | create | No registra dos personas con la misma identificación | create persona, save error duplicado | create datos de persona, llamada a save |
| C10 | findOne, update, delete | Devuelve un error al tratar con una persona inexistente | findOne sin personas | save sin llamar, remove sin llamar |

## Cobertura

![Ejecución de Pruebas y Tabla de Cobertura](./img/test_coverage.png)

## Regresión

Para la prueba de regresión, se cambiará el caso de uso C08, _elimina una persona existente_.
En este caso, se cambiará el identificador a otro, demostrando que la persona no se encontrará.

```ts
it('C08: elimina una persona existente', async () => {
  // ARRANG
  const id = 'uuid-123';

  const persona = {
    id_persona: 'hola',
    nombres: 'Mateo',
    apellidos: 'Sosa',
    identificacion: '1234567890',
    correo: 'mateo@sosa.com',
    telefono: '0987654321',
    estado: true,
  };

  mockPersonaRepository.findOneBy.mockImplementation(
    async (criterio) => {
      return criterio.id_persona === persona.id_persona
        ? persona
        : null;
    },
  );

  mockPersonaRepository.remove.mockResolvedValue(persona);

  // ACT
  const resultado = await service.remove(id);

  // ASSERT
  expect(mockPersonaRepository.findOneBy).toHaveBeenCalledWith({
    id_persona: id,
  });
  expect(mockPersonaRepository.remove).toHaveBeenCalledWith(persona);
  expect(resultado).toBeUndefined();
});

```

Al ejecutar las pruebas:

![Ejecución de Pruebas con Error en el Caso de Uso C08](./img/test_c08_fail.png)

## Uso de IA

### Prompt

```txt
Teniendo en cuenta un CRUD de Personas cuya entidad es:

@Entity('persona')
export class Persona {
  @PrimaryGeneratedColumn('uuid')
  id_persona!: string;

  @Column({ type: 'varchar', length: 100 })
  nombres!: string;

  @Column({ type: 'varchar', length: 100 })
  apellidos!: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  identificacion!: string;

  @Column({ type: 'varchar', length: 150 })
  correo!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefono!: string | null;

  @Column({ type: 'boolean', default: true })
  estado!: boolean;
}

Genera únicamente 10 casos de prueba sin completar, solo con la descripción, para incorporar en mi archivo .spec.ts
```

### Resultado

![Resultado de _Prompt_ en ChatGPT](./img/ai.png)
