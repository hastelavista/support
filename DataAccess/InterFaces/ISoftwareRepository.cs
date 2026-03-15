using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using DataAccess.Model.setup;
using DataAccess.Model.Software;
using Helper;

namespace DataAccess.InterFaces
{
    public interface ISoftwareRepository
    {
        #region Software
        Task<DataTable> GetSoftwareIdsBySoftwareUserId(int userId);
        #endregion

        #region SoftwareUsers

        Task<DataTable> GetSoftwareUsersFilteredAsync();
        Task<DbResponse> InsertSoftwareUsersAsync(SoftwareUser model);
        Task<DbResponse> AddSoftwareUsersAsync (SoftwareUserAdd model);
        Task<DbResponse> DeleteSoftwareUserAsync(int id);

        #endregion


        #region SoftwareUserDetailslist

        Task<DataTable> GetSoftwareUserName(int id);
        Task<DataTable> GetSoftwareUserDetails(int id, int permissionId);
        Task<DbResponse> InsertSoftwareUserDetails(SoftwareUserDetail model);
        Task<DbResponse> DeleteSoftwareUserDetails(int id);
        
        #endregion

    }
}
