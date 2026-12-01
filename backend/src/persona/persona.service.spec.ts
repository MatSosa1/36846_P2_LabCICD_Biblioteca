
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
