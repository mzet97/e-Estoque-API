using e_Estoque_API.Application.Taxes.ViewModels;
using e_Estoque_API.Application.Common;
using e_Estoque_API.Application.Dtos.InputModels;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.Application.Taxes.Queries.Handlers;

public class GridifyTaxQueryHandler : IRequestHandler<GridifyTaxQuery, BaseResultList<TaxViewModel>>
{
    private readonly ITaxRepository _taxRepository;

    public GridifyTaxQueryHandler(ITaxRepository taxRepository)
    {
        _taxRepository = taxRepository;
    }

    public async Task<BaseResultList<TaxViewModel>> Handle(GridifyTaxQuery request, CancellationToken cancellationToken)
    {
        // Obtém o DbSet dos impostos
        var query = _taxRepository.GetAllQueryable()
            .Include(t => t.Category);

        // Aplica Gridify (filtros, ordenação e paginação)
        var result = await query.ApplyGridifyAsync(request);

        // Converte para ViewModels
        var viewModels = result.Data.Select(TaxViewModel.FromEntity).ToList();

        return new BaseResultList<TaxViewModel>(viewModels, result.PagedResult);
    }
}