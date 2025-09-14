using e_Estoque_API.Application.Customers.Queries;
using e_Estoque_API.Application.Customers.Queries.Handlers;
using e_Estoque_API.Application.Customers.ViewModels;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Domain.ValueObjects;
using Moq;
using System.Linq.Expressions;
using Xunit;

namespace e_Estoque_API.UnitTest.Customers.Queries.Handlers;

public class SearchCustomerQueryHandlerTest : BaseTest
{
    private readonly Mock<ICustomerRepository> _customerRepositoryMock;
    private readonly SearchCustomerQueryHandler _handler;

    public SearchCustomerQueryHandlerTest()
    {
        _customerRepositoryMock = new Mock<ICustomerRepository>();
        _handler = new SearchCustomerQueryHandler(_customerRepositoryMock.Object);
    }

    [Fact]
    public async Task SearchCustomerQueryHandlerSuccess()
    {
        // Arrange
        var customerAddress = new CustomerAddress(
            "Test Street",
            "123",
            "Apt 1",
            "Test Neighborhood",
            "Test District",
            "Test City",
            "Test Country",
            "12345-678",
            "-23.5505",
            "-46.6333"
        );
        
        var customers = new List<Customer>
        {
            Customer.Create("Customer 1", "12345678901", "customer1@test.com", "Description 1", "123456789", customerAddress),
            Customer.Create("Customer 2", "12345678902", "customer2@test.com", "Description 2", "987654321", customerAddress)
        };

        var pagedResult = new PagedResult(1, 1, 10, 2);
        var expectedResult = new BaseResultList<Customer>(customers, pagedResult);

        var query = new SearchCustomerQuery
        {
            Name = "Customer",
            PageIndex = 1,
            PageSize = 10
        };

        _customerRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Customer, bool>>>(),
                It.IsAny<Func<IQueryable<Customer>, IOrderedQueryable<Customer>>>(),
                It.IsAny<string>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(2, result.PagedResult.RowCount);
        Assert.Equal(2, result.Data.Count());
        _customerRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Customer, bool>>>(),
            It.IsAny<Func<IQueryable<Customer>, IOrderedQueryable<Customer>>>(),
            It.IsAny<string>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }

    [Fact]
    public async Task SearchCustomerQueryHandlerWithFilters()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        var customerAddress = new CustomerAddress(
            "Specific Street",
            "456",
            "Apt 2",
            "Specific Neighborhood",
            "Specific District",
            "Specific City",
            "Specific Country",
            "54321-876",
            "-23.5505",
            "-46.6333"
        );
        
        var customers = new List<Customer>
        {
            Customer.Create("Specific Customer", "98765432101", "specific@test.com", "Specific Description", "555666777", customerAddress)
        };

        var pagedResult = new PagedResult(1, 1, 10, 1);
        var expectedResult = new BaseResultList<Customer>(customers, pagedResult);

        var query = new SearchCustomerQuery
        {
            Id = customerId,
            Name = "Specific Customer",
            Email = "specific@test.com",
            DocId = "98765432101",
            PageIndex = 1,
            PageSize = 10
        };

        _customerRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Customer, bool>>>(),
                It.IsAny<Func<IQueryable<Customer>, IOrderedQueryable<Customer>>>(),
                It.IsAny<string>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(1, result.PagedResult.RowCount);
        Assert.Single(result.Data);
        _customerRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Customer, bool>>>(),
            It.IsAny<Func<IQueryable<Customer>, IOrderedQueryable<Customer>>>(),
            It.IsAny<string>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }

    [Fact]
    public async Task SearchCustomerQueryHandlerEmptyResult()
    {
        // Arrange
        var customers = new List<Customer>();
        var pagedResult = new PagedResult(1, 1, 10, 0);
        var expectedResult = new BaseResultList<Customer>(customers, pagedResult);

        var query = new SearchCustomerQuery
        {
            Name = "Non-existent Customer",
            PageIndex = 1,
            PageSize = 10
        };

        _customerRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Customer, bool>>>(),
                It.IsAny<Func<IQueryable<Customer>, IOrderedQueryable<Customer>>>(),
                It.IsAny<string>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(0, result.PagedResult.RowCount);
        Assert.Empty(result.Data);
        _customerRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Customer, bool>>>(),
            It.IsAny<Func<IQueryable<Customer>, IOrderedQueryable<Customer>>>(),
            It.IsAny<string>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }
}