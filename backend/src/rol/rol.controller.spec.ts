
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';

import { CreateRolDto } from './dto/create-rol.dto.js';
import { UpdateRolDto } from './dto/update-rol.dto.js';
import { Rol } from './entities/rol.entity.js';
import { RolController } from './rol.controller.js';
import { RolService } from './rol.service.js';

describe('RolController', () => {
  let controller: RolController;

  let service: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  const mockId = '550e8400-e29b-41d4-a716-446655440000';

  const mockRol: Rol = {
    id_rol: mockId,
    nombre: 'Administrador',
    descripcion: 'Acceso total a la gestión del sistema bibliotecario',
    estado: true,
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolController],
      providers: [
        {
          provide: RolService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<RolController>(RolController);
  });

  it('debe crear un rol delegando en RolService.create', async () => {
    // ARRANGE
    const dto: CreateRolDto = {
      nombre: 'Administrador',
      descripcion: 'Acceso total a la gestión del sistema bibliotecario',
      estado: true,
    };

    service.create.mockResolvedValue(mockRol);

    // ACT
    const result = await controller.create(dto);

    // ASSERT
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(service.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockRol);
  });

  it('debe listar todos los roles delegando en RolService.findAll', async () => {
    // ARRANGE
    service.findAll.mockResolvedValue([mockRol]);

    // ACT
    const result = await controller.findAll();

    // ASSERT
    expect(service.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([mockRol]);
  });

  it('debe obtener un rol por ID delegando en RolService.findOne', async () => {
    // ARRANGE
    service.findOne.mockResolvedValue(mockRol);

    // ACT
    const result = await controller.findOne(mockId);

    // ASSERT
    expect(service.findOne).toHaveBeenCalledTimes(1);
    expect(service.findOne).toHaveBeenCalledWith(mockId);
    expect(result).toEqual(mockRol);
  });

  it('debe actualizar un rol delegando en RolService.update', async () => {
    // ARRANGE
    const dto: UpdateRolDto = {
      nombre: 'Bibliotecario',
    };

    const updated = {
      ...mockRol,
      ...dto,
    };

    service.update.mockResolvedValue(updated);

    // ACT
    const result = await controller.update(mockId, dto);

    // ASSERT
    expect(service.update).toHaveBeenCalledTimes(1);
    expect(service.update).toHaveBeenCalledWith(mockId, dto);
    expect(result).toEqual(updated);
  });

  it('debe eliminar un rol delegando en RolService.remove', async () => {
    // ARRANGE
    service.remove.mockResolvedValue(undefined);

    // ACT
    const result = controller.remove(mockId);

    // ASSERT
    await expect(result).resolves.toBeUndefined();
    expect(service.remove).toHaveBeenCalledTimes(1);
    expect(service.remove).toHaveBeenCalledWith(mockId);
  });
});
