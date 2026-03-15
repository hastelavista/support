using DataAccess.InterFaces;
using DataAccess.Model.setup;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tset.Models;

namespace tset.Controllers

{
    [ApiController]
    [Route("api/[Controller]")]
    public class SetupController : Controller
    {
        private readonly ISetupRepository _setupRepo;
        public SetupController(ISetupRepository setupRepo)
        {
            _setupRepo = setupRepo;
        }

        #region FiscalYear "आर्थिक वर्ष"

        [Route("fiscalyears")]
        public async Task<ListModel> FiscalYear(int skip, int take, string filter)
        {
            var model = new ListModel();
            model.Data = await _setupRepo.GetFiscalYear(skip, take, filter);
            model.TotalCount = await _setupRepo.GetFiscalYearCount(filter);

            return model;
        }

        [Route("fystatuschanged/{id}")]
        public async Task<IActionResult> FiscalYearStatusChanged(int id)
        {
            var response = await _setupRepo.FiscalYearStatusChanged(id);
            return Ok();
        }

        [HttpPost]
        [Route("savefiscalyear")]
        public async Task<FiscalYear> SaveFiscalYear(FiscalYear model)
        {
            var response = await _setupRepo.SaveFiscalYear(model);
            return model;
        }

        [HttpDelete]
        [Route("deletefiscalyear")]
        public async Task<IActionResult> DeleteFiscalYear(int id)
        {
            var response = await _setupRepo.DeleteFiscalYear(id);
            return Ok();
        }

        #endregion

        #region Users

        [Route("users")]
        public async Task<IActionResult> Users()
        {
            var users = await _setupRepo.GetUsers();
            return Ok(users);
        }

        #endregion


        #region Software List

        [HttpGet]
        [Route("softwarelist")]
        public async Task<IActionResult> SoftwareList()
        {
            var data = await _setupRepo.GetSoftwares();
            return Ok(data);
        }

        [HttpPost]
        [Route("savesoftware")]
        public async Task<IActionResult> InsertSoftwareList(SoftwareList model)
        {
            var currentuser = SessionData.CurrentUser;
            var created = currentuser.Id;
            var modified = currentuser.Id;
            var data = await _setupRepo.InsertSoftwareAsync(model);
            return Ok(data);
        }

        [HttpDelete]
        [Route("deletesoftware")]
        public async Task<IActionResult> DeleteSoftware(int id)
        {
            await _setupRepo.DeleteSoftwareAsync(id);
            return Ok();
        }

        #endregion
    }
}
