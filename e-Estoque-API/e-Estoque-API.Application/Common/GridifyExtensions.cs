using Gridify;
using Microsoft.EntityFrameworkCore;
using e_Estoque_API.Core.Models;

namespace e_Estoque_API.Application.Common;

public static class GridifyExtensions
{
    /// <summary>
    /// Aplica filtros, ordenação e paginação usando Gridify
    /// </summary>
    /// <typeparam name="T">Tipo da entidade</typeparam>
    /// <param name="query">Query do Entity Framework</param>
    /// <param name="gridifyQuery">Parâmetros de filtro, ordenação e paginação</param>
    /// <returns>Resultado paginado usando BaseResultList</returns>
    public static async Task<BaseResultList<T>> ApplyGridifyAsync<T>(
        this IQueryable<T> query,
        IGridifyQuery gridifyQuery) where T : class
    {
        // Aplica filtros e ordenação
        var filteredQuery = query.ApplyFiltering(gridifyQuery);
        var orderedQuery = filteredQuery.ApplyOrdering(gridifyQuery);
        
        // Conta o total de registros após filtros
        var totalCount = await orderedQuery.CountAsync();
        
        // Calcula informações de paginação
        var pageSize = gridifyQuery.PageSize;
        var currentPage = gridifyQuery.Page;
        
        // Cria o PagedResult usando a classe existente
        var pagedResult = PagedResult.Create(currentPage, pageSize, totalCount);
        
        // Aplica paginação
        var pagedQuery = orderedQuery.ApplyPaging(gridifyQuery);
        
        // Executa a query
        var items = await pagedQuery.ToListAsync();
        
        return new BaseResultList<T>(items, pagedResult);
    }
    
    /// <summary>
    /// Aplica apenas filtros e ordenação sem paginação
    /// </summary>
    /// <typeparam name="T">Tipo da entidade</typeparam>
    /// <param name="query">Query do Entity Framework</param>
    /// <param name="gridifyQuery">Parâmetros de filtro e ordenação</param>
    /// <returns>Query filtrada e ordenada</returns>
    public static IQueryable<T> ApplyGridifyFiltering<T>(
        this IQueryable<T> query,
        IGridifyQuery gridifyQuery) where T : class
    {
        return query
            .ApplyFiltering(gridifyQuery)
            .ApplyOrdering(gridifyQuery);
    }
}