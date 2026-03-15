using DataAccess.Model.Setup;
using Helper;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.InterFaces
{
    public interface IUserRepository : IDisposable
    {
        Task<DataTable> Login(LoginModel model);
        Task<User> GetUserById(int id);
        Task<User> GetUserByUserNameAsync(LoginModel model);
        Task<DataTable> GetUserByUsernameAsync(string userName);
        Task<string> GetUserSaltByUsernameAsync(string userName);
        Task<DbResponse> ChangePasswordAsync(int userId, string salt, string password);


        #region user Mgt
        Task<DataTable> GetUser();
        Task<DbResponse> SaveUser(User model);
        Task<DbResponse> DeleteUser(int id);
        #endregion


        #region API USer
        Task<DataTable> API_GetUsers();
        Task<string> API_MapUser(int UserId, string token);
        Task<DataTable> API_AuthorizeUser(string auth_token);
        #endregion
    }
}
