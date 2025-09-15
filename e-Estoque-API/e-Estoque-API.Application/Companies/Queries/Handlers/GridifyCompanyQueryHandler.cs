using e_Estoque_API.Application.Companies.ViewModels;
using e_Estoque_API.Application.Common;
using e_Estoque_API.Application.Dtos.InputModels;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.Application.Companies.Queries.Handlers;

public class GridifyCompanyQueryHandler : IRequestHandler<GridifyCompanyQuery, BaseResultList<CompanyViewModel>>
{
    private readonly ICompanyRepository _companyRepository;

    public GridifyCompanyQueryHandler(ICompanyRepository companyRepository)
    {
        _companyRepository = companyRepository;
    }

    public async Task<BaseResultList<CompanyViewModel>> Handle(GridifyCompanyQuery request, CancellationToken cancellationToken)
    {
        // Obtém o DbSet das empresas
        var query = _companyRepository.GetAllQueryable()
            .Include(c => c.CompanyAddress);

        // Aplica Gridify (filtros, ordenação e paginação)
        var result = await query.ApplyGridifyAsync(request);

        // Converte para ViewModels
        var viewModels = result.Data.Select(CompanyViewModel.FromEntity).ToList();

        return new BaseResultList<CompanyViewModel>(viewModels, result.PagedResult);
    }
}