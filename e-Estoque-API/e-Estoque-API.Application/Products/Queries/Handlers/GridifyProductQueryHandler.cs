using e_Estoque_API.Application.Products.ViewModels;
using e_Estoque_API.Application.Common;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.Application.Products.Queries.Handlers;

public class GridifyProductQueryHandler : IRequestHandler<GridifyProductQuery, BaseResultList<ProductViewModel>>
{
    private readonly IProductRepository _productRepository;

    public GridifyProductQueryHandler(IProductRepository productRepository)
    {
        _productRepository = productRepository;
    }

    public async Task<BaseResultList<ProductViewModel>> Handle(GridifyProductQuery request, CancellationToken cancellationToken)
    {
        // Obtém o DbSet dos produtos
        var query = _productRepository.GetAllQueryable()
            .Include(p => p.Category)
            .Include(p => p.Company)
            .ThenInclude(c => c.CompanyAddress);

        // Aplica Gridify (filtros, ordenação e paginação)
        var result = await query.ApplyGridifyAsync(request);

        // Converte para ViewModels
        var viewModels = result.Data.Select(ProductViewModel.FromEntity).ToList();

        return new BaseResultList<ProductViewModel>(viewModels, result.PagedResult);
    }
}