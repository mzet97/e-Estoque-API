using e_Estoque_API.Application.Products.Queries;
using e_Estoque_API.Application.Products.Queries.Handlers;
using e_Estoque_API.Application.Products.ViewModels;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using Moq;
using System.Linq.Expressions;
using Xunit;

namespace e_Estoque_API.UnitTest.Products.Queries.Handlers;

public class SearchProductQueryHandlerTest : BaseTest
{
    private readonly Mock<IProductRepository> _productRepositoryMock;
    private readonly SearchProductQueryHandler _handler;

    public SearchProductQueryHandlerTest()
    {
        _productRepositoryMock = new Mock<IProductRepository>();
        _handler = new SearchProductQueryHandler(_productRepositoryMock.Object);
    }

    [Fact]
    public async Task SearchProductQueryHandlerSuccess()
    {
        // Arrange
        var categoryId = Guid.NewGuid();
        var companyId = Guid.NewGuid();
        
        var products = new List<Product>
        {
            Product.Create("Product 1", "Description 1", "Short Desc 1", 100.00m, 1.0m, 10.0m, 5.0m, "image1.jpg", categoryId, companyId),
            Product.Create("Product 2", "Description 2", "Short Desc 2", 200.00m, 2.0m, 20.0m, 10.0m, "image2.jpg", categoryId, companyId)
        };

        var pagedResult = new PagedResult(1, 1, 10, 2);
        var expectedResult = new BaseResultList<Product>(products, pagedResult);

        var query = new SearchProductQuery
        {
            Name = "Product",
            PageIndex = 1,
            PageSize = 10
        };

        _productRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Product, bool>>>(),
                It.IsAny<Func<IQueryable<Product>, IOrderedQueryable<Product>>>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(2, result.PagedResult.RowCount);
        Assert.Equal(2, result.Data.Count());
        _productRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Product, bool>>>(),
            It.IsAny<Func<IQueryable<Product>, IOrderedQueryable<Product>>>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }

    [Fact]
    public async Task SearchProductQueryHandlerWithFilters()
    {
        // Arrange
        var categoryId = Guid.NewGuid();
        var companyId = Guid.NewGuid();
        var productId = Guid.NewGuid();
        
        var products = new List<Product>
        {
            Product.Create("Specific Product", "Specific Description", "Short Desc", 150.00m, 1.5m, 15.0m, 7.5m, "image.jpg", categoryId, companyId)
        };

        var pagedResult = new PagedResult(1, 1, 10, 1);
        var expectedResult = new BaseResultList<Product>(products, pagedResult);

        var query = new SearchProductQuery
        {
            Id = productId,
            Name = "Specific Product",
            Description = "Specific Description",
            IdCategory = categoryId,
            IdCompany = companyId,
            PageIndex = 1,
            PageSize = 10
        };

        _productRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Product, bool>>>(),
                It.IsAny<Func<IQueryable<Product>, IOrderedQueryable<Product>>>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(1, result.PagedResult.RowCount);
        Assert.Single(result.Data);
        _productRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Product, bool>>>(),
            It.IsAny<Func<IQueryable<Product>, IOrderedQueryable<Product>>>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }

    [Fact]
    public async Task SearchProductQueryHandlerEmptyResult()
    {
        // Arrange
        var pagedResult = new PagedResult(1, 0, 10, 0);
        var expectedResult = new BaseResultList<Product>(new List<Product>(), pagedResult);

        var query = new SearchProductQuery
        {
            Name = "NonExistent Product",
            PageIndex = 1,
            PageSize = 10
        };

        _productRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Product, bool>>>(),
                It.IsAny<Func<IQueryable<Product>, IOrderedQueryable<Product>>>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(0, result.PagedResult.RowCount);
        Assert.Empty(result.Data);
        _productRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Product, bool>>>(),
            It.IsAny<Func<IQueryable<Product>, IOrderedQueryable<Product>>>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }
}