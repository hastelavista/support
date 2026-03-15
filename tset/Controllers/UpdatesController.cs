using DataAccess.InterFaces;
using DataAccess.Model.Updates;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.IO;
using System.Threading.Tasks;
using tset.Models;
using Microsoft.AspNetCore.Hosting;


namespace tset.Controllers
{
    [Route("api/updates")]
    public class UpdatesController : Controller
    {
        private readonly IUpdatesRepository _updatesRepo;
        private readonly IWebHostEnvironment _env;

        public UpdatesController(IUpdatesRepository updatesRepo, IWebHostEnvironment env)
        {
            _updatesRepo = updatesRepo;
            _env = env;
        }


        private async Task<string?> SaveFile(IFormFile? file)
        {
            if (file != null && file.Length > 0)
            {
                var uploadFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                if (!Directory.Exists(uploadFolder))
                    Directory.CreateDirectory(uploadFolder);

                var uniqueFileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                var filePath = Path.Combine(uploadFolder, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                return uniqueFileName;
            }
            return null;
        }


        [HttpGet]
        [Route("updateTasklists/{id}")]
        public async Task<IActionResult> GetUpdateTaskLists(int? id)
        {
            var data = await _updatesRepo.GetUpdateTaskLists(id);
            return Ok(data);

        }

        [HttpGet]
        [Route("filteredUpdateTasklists")]
        public async Task<IActionResult> GetFilteredUpdateTaskLists(string? mitiFrom, string? mitiTo, int? softwareUserId, int? statusId, int? userId)
        {
            var data = await _updatesRepo.GetFilteredUpdateTaskLists(mitiFrom, mitiTo, softwareUserId, statusId, userId);
            return Ok(data);

        }

        [HttpPost]
        [Route("saveUpdateTasklist")]
        public async Task<IActionResult> SaveUpdateTasklist([FromForm] UpdateTask model)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var currentUser = SessionData.CurrentUser;
            model.CreatedBy = currentUser.Id;

            //saves to server
            var folderName = "updatetaskfiles";

            FInfo fileInfo = null;
            if (model.File != null && model.File.Length > 0)
                fileInfo = model.File.SaveFile(folderName);


            var taskId = await _updatesRepo.SaveUpdateTasklist(model);

            if (fileInfo != null)
            {
                var oldFile = await _updatesRepo.GetUpdateTaskOldFilePath(taskId);

                if (oldFile != null)
                {
                    var relativePath = oldFile.TrimStart('/', '\\'); 
                    var path = Path.Combine(_env.WebRootPath, relativePath);
                    if (System.IO.File.Exists(path))
                    {
                        System.IO.File.Delete(path);
                    }
                }
                await _updatesRepo.SaveUpdateTaskFile(taskId, fileInfo);
            }

            return Ok(new
            {
                taskId, file = fileInfo
            });
        }

        [HttpDelete]
        [Route("deleteUpdateTasklist")]
        public async Task<IActionResult> DeleteUpdateTasklist(int id)
        {
            var currentUser = SessionData.CurrentUser;
            var data = await _updatesRepo.DeleteUpdateTasklist(id);
            return Ok(data);
        }



    }
}
