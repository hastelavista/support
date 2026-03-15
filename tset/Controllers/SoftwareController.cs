using System.IO;
using System.Threading.Tasks;
using DataAccess.InterFaces;
using DataAccess.Model.Software;
using Microsoft.AspNetCore.Mvc;
using tset.Models;

namespace tset.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SoftwareController : Controller
    {

        private readonly ISoftwareRepository _softwarerepo;
        public SoftwareController(ISoftwareRepository softwarerepo)
        {
            _softwarerepo = softwarerepo;
        }
        public IActionResult Index()
        {
            return View();
        }

        #region Software

        [HttpGet]
        [Route("softwarelist/{softwareUserId}")]
        public async Task<IActionResult> GetSoftwareListBySoftwareUserId(int softwareUserId)
        {
            var data = await _softwarerepo.GetSoftwareIdsBySoftwareUserId(softwareUserId);
            return Ok(data);
        }

        #endregion

        #region SoftwareUser: Part 2 (ADDFORM)
        [HttpPost]
        [Route("addsoftwareuserlists")]
        public async Task<IActionResult> AddSoftwareUsers(SoftwareUserAdd model)
        {
            var currentUser = SessionData.CurrentUser;
            model.CreatedBy = currentUser.Id;
            var data = await _softwarerepo.AddSoftwareUsersAsync(model);
            return Ok(data);
        }
        #endregion


        #region SoftwareUsers

        [HttpGet]
        [Route("softwareuserlists")]
        public async Task<IActionResult> GetSoftwareUsers()
        {
            var data = await _softwarerepo.GetSoftwareUsersFilteredAsync();
            return Ok(data);
        }

        [HttpPost]
        [Route("savesoftwareuserlists")]
        public async Task<IActionResult> SaveSoftwareUsers(SoftwareUser model)
        {
            var currentUser =  SessionData.CurrentUser;
            model.CreatedBy = currentUser.Id;
            var data = await _softwarerepo.InsertSoftwareUsersAsync(model);
            return Ok(data);
        }

        [HttpDelete]
        [Route("deletesoftwareuserlists")]
        public async Task<IActionResult> DeleteSoftwareUsers(int id)
        {
            var data = await _softwarerepo.DeleteSoftwareUserAsync(id);
            return Ok(data);
        }

        #endregion


        #region SoftwareUserDetails
        [HttpGet]
        [Route("softwareusername/{id}")]
        public async Task<IActionResult> GetSoftwareUserName(int id)
        {
            var data = await _softwarerepo.GetSoftwareUserName(id);
            return Ok(data);
        }

        [HttpGet]
        [Route("softwareuserdetaillists/{id}")]
        public async Task<IActionResult> GetSoftwareUserDetails(int id)
        {
            var currentUser = SessionData.CurrentUser;
            var data = await _softwarerepo.GetSoftwareUserDetails(id, currentUser.PermissionId);
            return Ok(data);
           
        }

        [HttpPost]
        [Route("savesoftwareuserdetaillists")]
        public async Task<IActionResult> SaveSoftwareUserDetails(SoftwareUserDetail model)
        { 
            var currentUser = SessionData.CurrentUser;
            model.CreatedBy = currentUser.Id;
            var data = await _softwarerepo.InsertSoftwareUserDetails(model);
            return Ok(data);
        }

        [HttpDelete]
        [Route("deletesoftwareuserdetaillists")]
        public async Task<IActionResult> DeleteSoftwareUserDetails(int id)
        {
            var data = await _softwarerepo.DeleteSoftwareUserDetails(id);
            return Ok(data);
        }

        #endregion 

    }
}
