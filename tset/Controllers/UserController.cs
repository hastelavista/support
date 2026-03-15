using DataAccess.InterFaces;
using DataAccess.Model.Setup;
using Helper;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Data;
using System.Net;
using System.Security.Claims;
using System.Threading.Tasks;
using tset.Models;

namespace tset.Controllers
{
    [Route("[controller]")]
    [Authorize(AuthenticationSchemes = CookieAuthenticationDefaults.AuthenticationScheme)]
    //[Authorize]
    public class UserController : Controller
    {
        private IUserRepository _userRepo;
        public UserController(IUserRepository userRepo) {
            _userRepo = userRepo;
        }

        #region User Login 
        [HttpGet]
        [AllowAnonymous]
        [Route("login")]
        public IActionResult Login()
        {
            return PartialView();
        }
        [HttpPost]
        [AllowAnonymous]
        [Route("login")]
        public async Task<IActionResult> Login(LoginModel model)
        {
            if(ModelState.IsValid)
            {
                var enc = new EncryptionService();
                var userSalt = await _userRepo.GetUserSaltByUsernameAsync(model.Username);
                if (model == null || userSalt == null)
                {
                    ModelState.AddModelError("Summary", "Invalid username or password");
                    return PartialView(model);
                }
                else
                {
                    model.Password = enc.CreatePasswordHash(model.Password, userSalt);
                    var signedUser = await _userRepo.Login(model);
                    if(signedUser.Rows.Count ==0)
                    {
                        ModelState.AddModelError("Summary", "Inavalid username or password");
                        return PartialView(model);
                    }
                    else
                    {
                        await AddCredentialAsync(signedUser);
                        if (Url.IsLocalUrl(""))
                            return Redirect("");
                        else
                            return RedirectToAction("index", "Home");
                    }
                }
            }
            else
            {
                ModelState.AddModelError("Summary", "Invalid login");
                return PartialView(model);
            }
        }

        [HttpGet]
        [Route("isloggedin")]
        public IActionResult IsLoggedIn()
        {
            if (User.Identity.IsAuthenticated)
            {
                var currentUser = SessionData.CurrentUser;
                return Ok(new { isAuthenticated = true, user = currentUser.Name, permission = currentUser.PermissionId });
            }
            else
            {
                return Ok(new {isAuthenticated= false });
            }
        }

        [AllowAnonymous]
        [HttpGet]
        [Route("LogoutFederationFrontChannel")]
        public void LogoutFederationFrontChannel()
        {
            HttpContext.SignOutAsync("cookie");
            var cookies = Request.Cookies?.Keys;

            if (cookies != null)
            {
                foreach (var key in cookies)
                {
                    Response.Cookies.Delete(key);
                }
            }
        }


        private async Task AddCredentialAsync(DataTable user)
        {
            var claims = new List<Claim>
            {
                new Claim (ClaimTypes.Name, user.Rows[0]["Name"].ToString()),
                new Claim("Id",  user.Rows[0]["Id"].ToString()),
                new Claim("Username", user.Rows[0]["Username"].ToString()),
                //new Claim("Department", user.Rows[0]["Department"].ToString()),
               
                new Claim("Permission",  user.Rows[0]["PermissionId"].ToString())
            };
            var claimsIdenntity = new ClaimsIdentity(
                claims, CookieAuthenticationDefaults.AuthenticationScheme);
            var authProperties = new AuthenticationProperties
            {
                AllowRefresh = true,
                IsPersistent = false
            };
            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                new ClaimsPrincipal(claimsIdenntity), authProperties);

        }

        [HttpGet]
        [Route("LogOff")]
        public IActionResult LogOff()
        {
            if (Utility.Configuration.GetSection("IdentityServer") != null && Convert.ToBoolean(Utility.Configuration["IdentityServer:Enable"])) 
            {
                HttpContext.SignOutAsync();
                return Redirect($"{Utility.Configuration["IdentityServer:Endpoint"]}Account/Logout");
            }
            else
            {
                HttpContext.SignOutAsync();
                return RedirectToAction("Login");
            }
        }

        #endregion

        #region UserMangement

        [Authorize(Policy = "AdminOnly")]
        [Route("users")]  
        public async  Task<DataTable> GetUser()
        {
        
            var model = await _userRepo.GetUser();
            return model;
        }
        [HttpPost]
        [Route("saveuser")]
        public async Task<IActionResult> SaveUser([FromBody] User model)
        {
       
                var svc = new EncryptionService();
                var salt = svc.CreateSaltKey(10);
                model.Password = svc.CreatePasswordHash(model.Password, salt);
                model.Salt = salt;
            
            var response = await _userRepo.SaveUser(model);

            if (response.HasError)
            {
                return BadRequest(new { success = false, message = response.Message });
            }
            return Ok(model);
        }

        [HttpPost]
        [Route("changepassword")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePassword model)
        {
            var svc = new EncryptionService();
            var user = await _userRepo.GetUserById(SessionData.CurrentUser.Id);
            var salt = user.Salt;
            var pwd = svc.CreatePasswordHash(model.CurrentPassword, salt);
            if (pwd != user.Password)
            {
                //Response.StatusCode = (int)HttpStatusCode.SeeOther;
                return Ok(new { message = "Current password not matched.", hasError = true });
            }

            if (ModelState.IsValid)
            {
                user.Password = svc.CreatePasswordHash(model.ConfirmPassword, salt);
                var result = await _userRepo.ChangePasswordAsync(user.Id, salt, user.Password);
                //await AddCredentialAsync(user);
                return Ok(result);
            }
            // Response.StatusCode = (int)HttpStatusCode.SeeOther;
            return Ok(new { message = "Unable to change password.", hasError = true });
        }


        [HttpPost]
        [Route("userpasswordchange")]
        public async Task<IActionResult> UserPasswordChange([FromBody] UserPasswordChange model)
        {
            var svc = new EncryptionService();
            model.NewPassword = model.NewPassword.Trim();
            var salt = svc.CreateSaltKey(32);
            var Password = svc.CreatePasswordHash(model.NewPassword, salt);
            var result = await _userRepo.ChangePasswordAsync(model.Id, salt, Password);
            return Ok(result);
            
        }

        [HttpDelete]
        [Route("deleteuser")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var response = await _userRepo.DeleteUser(id);
            return Ok();
        }

        #endregion
    }
}
