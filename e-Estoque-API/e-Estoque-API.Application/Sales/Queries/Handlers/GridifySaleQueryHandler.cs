using e_Estoque_API.Application.Sales.ViewModels;
using e_Estoque_API.Application.Common;
using e_Estoque_API.Application.Dtos.InputModels;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.Application.Sales.Queries.Handlers;

public class GridifySaleQueryHandler : IRequestHandler<GridifySaleQuery, BaseResultList<SaleViewModel>>
{
    private readonly ISaleRepository _saleRepository;

    public GridifySaleQueryHandler(ISaleRepository saleRepository)
    {
        _saleRepository = saleRepository;
    }

    public async Task<BaseResultList<SaleViewModel>> Handle(GridifySaleQuery request, CancellationToken cancellationToken)
    {
        // Obtém o DbSet das vendas
        var query = _saleRepository.GetAllQueryable()
            .Include(s => s.Customer)
            .Include(s => s.SaleProducts)
            .ThenInclude(sp => sp.Product)
            .ThenInclude(p => p.Category)
            .Include(s => s.SaleProducts)
            .ThenInclude(sp => sp.Product)
            .ThenInclude(p => p.Company);

        // Aplica Gridify (filtros, ordenação e paginação)
        var result = await query.ApplyGridifyAsync(request);

        // Converte para ViewModels
        var viewModels = result.Data.Select(SaleViewModel.FromEntity).ToList();

        return new BaseResultList<SaleViewModel>(viewModels, result.PagedResult);
    }
}