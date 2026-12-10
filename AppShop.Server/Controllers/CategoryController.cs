using AppShop.Business.DataModel;
using AppShop.Business.Entity;
using AppShop.Business.IService;
using AppShop.Server.Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace AppShop.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]/[action]")]
    public class CategoryController : BaseController
    {

        private readonly ICategoryService service;
        public CategoryController(ICategoryService _service, ILogService _logService) : base(_logService)
        {
            service = _service;
        }
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public IActionResult Add(InCategory input) => Response(() => service.Add(input));
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public IActionResult Update(InCategoryById input) => Response(() => service.Update(input));
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public IActionResult Delete(int id) => Response(() => service.Delete(id));
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public IActionResult GetAll() => Response(() => service.GetAll(false));
        [HttpGet]
        public IActionResult GetAllForSearch() => Response(() => service.GetAll(true));
        [HttpPost]
        public IActionResult GetById(InRecord input) => Response(() => service.GetById(int.Parse(input.Id)));
    }
}