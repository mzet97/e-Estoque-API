using e_Estoque_API.Application.Common.Behaviours;
using e_Estoque_API.Core.Exceptions;
using System.Net;
using System.Text.Json;

namespace e_Estoque_API.API.Extensions;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _log;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> log)
    {
        _log = log;
        _next = next;
    }

    public async Task InvokeAsync(HttpContext httpContext)
    {
        try
        {
            await _next(httpContext);
        }
        catch (Exception ex)
        {
            _log.LogError(ex.Message);
            await HandleExceptionAsync(httpContext, ex);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        HttpStatusCode code = HttpStatusCode.InternalServerError;

        if (exception is e_Estoque_API.Core.Exceptions.NotFoundException) code = HttpStatusCode.NotFound;
        if (exception is ValidationException) code = HttpStatusCode.UnprocessableContent;
        if (exception is e_Estoque_API.Core.Exceptions.ValidationException) code = HttpStatusCode.BadRequest;
        if (exception is ForbiddenAccessException) code = HttpStatusCode.Forbidden;
        if (exception is UnauthorizedAccessException) code = HttpStatusCode.Unauthorized;

        string result = JsonSerializer.Serialize(new { error = exception.Message });

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)code;

        return context.Response.WriteAsync(result);
    }
}