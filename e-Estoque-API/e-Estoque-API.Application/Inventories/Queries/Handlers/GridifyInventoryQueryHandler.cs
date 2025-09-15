using e_Estoque_API.Application.Inventories.ViewModels;
using e_Estoque_API.Application.Common;
using e_Estoque_API.Application.Dtos.InputModels;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.Application.Inventories.Queries.Handlers;

public class GridifyInventoryQueryHandler : IRequestHandler<GridifyInventoryQuery, BaseResultList<InventoryViewModel>>
{
    private readonly IInventoryRepository _inventoryRepository;

    public GridifyInventoryQueryHandler(IInventoryRepository inventoryRepository)
    {
        _inventoryRepository = inventoryRepository;
    }

    public async Task<BaseResultList<InventoryViewModel>> Handle(GridifyInventoryQuery request, CancellationToken cancellationToken)
    {
        // Obtém o DbSet dos inventários
        var query = _inventoryRepository.GetAllQueryable()
            .Include(i => i.Product)
            .ThenInclude(p => p.Category)
            .Include(i => i.Product)
            .ThenInclude(p => p.Company);

        // Aplica Gridify (filtros, ordenação e paginação)
        var result = await query.ApplyGridifyAsync(request);

        // Converte para ViewModels
        var viewModels = result.Data.Select(InventoryViewModel.FromEntity).ToList();

        return new BaseResultList<InventoryViewModel>(viewModels, result.PagedResult);
    }
}