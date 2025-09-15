using e_Estoque_API.Application.Categories.ViewModels;
using e_Estoque_API.Application.Common;
using e_Estoque_API.Application.Dtos.InputModels;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.Application.Categories.Queries.Handlers;

public class GridifyCategoryQueryHandler : IRequestHandler<GridifyCategoryQuery, BaseResultList<CategoryViewModel>>
{
    private readonly ICategoryRepository _categoryRepository;

    public GridifyCategoryQueryHandler(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    public async Task<BaseResultList<CategoryViewModel>> Handle(GridifyCategoryQuery request, CancellationToken cancellationToken)
    {
        // Obtém o DbSet das categorias
        var query = _categoryRepository.GetAllQueryable()
            .Include(c => c.Taxs)
            .Include(c => c.Products);

        // Aplica Gridify (filtros, ordenação e paginação)
        var result = await query.ApplyGridifyAsync(request);

        // Converte para ViewModels
        var viewModels = result.Data.Select(CategoryViewModel.FromEntity).ToList();

        return new BaseResultList<CategoryViewModel>(viewModels, result.PagedResult);
    }
}