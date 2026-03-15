using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using DataAccess.Model.Common;
using DataAccess.Model.setup;
using DataAccess.Model.Setup;
using Helper;

namespace DataAccess.InterFaces
{
    public  interface ISetupRepository: IDisposable
    {
        #region Common Repository
       
        Task<List<District>> GetDistrictAsync();
        Task<List<Province>> GetProvincesAsync();
        Task<List<LocalBody>> GetLocalBodyAsync();
        Task<GeneralSetting> GetCompanyInfo();
        Task<List<Department>> GetDepartments();
        Task<List<Ward>> GetWards();
        Task<List<Permission>> GetPermissions();
        Task<FiscalYear> GetCurrentFiscalYear();
        Task<List<FiscalYear>> FiscalYearAll();
        Task<List<DataAccess.Model.Common.TaskStatus>> TaskStatus();

        #endregion


        #region FiscalYear
        Task<DataTable> GetFiscalYear(int skip, int take, string filter);
        Task<int> GetFiscalYearCount(string filter);
        Task<DbResponse> FiscalYearStatusChanged(int id);
        Task<DbResponse> SaveFiscalYear(FiscalYear model);
        Task<DbResponse> DeleteFiscalYear(int id);
        #endregion


        #region Users
        Task<List<User>> GetUsers();

        #endregion


        #region Software List

        Task<DataTable> GetSoftwares();
        Task<DbResponse> InsertSoftwareAsync(SoftwareList model);
        Task<DbResponse> DeleteSoftwareAsync(int id);

        #endregion

    }
}
