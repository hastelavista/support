using DataAccess.InterFaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tset.Models;

namespace tset.Controllers
{
    [Authorize]//(Policy = "AdminOnly")]
    [ApiController]
    [Route("api/report")]
    public class ReportController : Controller
    {
        private readonly IReportRepository _reportrepo;
        public ReportController(IReportRepository reportrepo)
        {
            _reportrepo = reportrepo;
        }


        [HttpGet]
        [Route("allreports")]
        public async Task<IActionResult> GetAllReport(string mitiFrom, string mitiTo, int? userId)
        {
            //var currentUser = SessionData.CurrentUser;
            var data = await _reportrepo.GetReport(mitiFrom, mitiTo, userId);
            return Ok(data);
        }
        



        #region Dashboard

        [HttpGet]
        [Route("barchart")]
        public async Task<IActionResult> GetBarchartData(int? userId)
        {
            //var currentUser = SessionData.CurrentUser;
            var data = await _reportrepo.GetBarchartData(userId);
            return Ok(data);
        }
        

        [HttpGet]
        [Route("todayupdatetasks")]
        public async Task<IActionResult> GetTodayUpdateTasks(int? userId)
        {
            //var currentUser = SessionData.CurrentUser;
            var data = await _reportrepo.GetTodayUpdateTasks(userId);
            return Ok(data);
        }

        #endregion
    }
}
