using e_Estoque_API.Application.Customers.ViewModels;
using e_Estoque_API.Application.Common;
using e_Estoque_API.Application.Dtos.InputModels;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace e_Estoque_API.Application.Customers.Queries.Handlers;

public class GridifyCustomerQueryHandler : IRequestHandler<GridifyCustomerQuery, BaseResultList<CustomerViewModel>>
{
    private readonly ICustomerRepository _customerRepository;

    public GridifyCustomerQueryHandler(ICustomerRepository customerRepository)
    {
        _customerRepository = customerRepository;
    }

    public async Task<BaseResultList<CustomerViewModel>> Handle(GridifyCustomerQuery request, CancellationToken cancellationToken)
    {
        // Obtém o DbSet dos clientes
        var query = _customerRepository.GetAllQueryable()
            .Include(c => c.CustomerAddress);

        // Aplica Gridify (filtros, ordenação e paginação)
        var result = await query.ApplyGridifyAsync(request);

        // Converte para ViewModels
        var viewModels = result.Data.Select(CustomerViewModel.FromEntity).ToList();

        return new BaseResultList<CustomerViewModel>(viewModels, result.PagedResult);
    }
}