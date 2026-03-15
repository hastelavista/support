using DataAccess.Model.Updates;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using System;
using System.IO;

namespace tset
{
    public static class Utility
    {
        public static IConfiguration Configuration { get; set; }

        public static string FileId =>  Guid.NewGuid().ToString().Substring(0, 10).ToUpper();
            
        public static FInfo SaveFile(this IFormFile file, string folder)
        {
            if (file == null || file.Length == 0) return null;

            var model = new FInfo
            {
                FileId = FileId,
                Extension = Path.GetExtension(file.FileName)
            };

            try
            {
                string directoryPath = Path.Combine(Helper.HttpHelper.ServerPath, "wwwroot", "uploads", folder);
                if (!Directory.Exists(directoryPath))
                    Directory.CreateDirectory(directoryPath);

                string filePath = Path.Combine(directoryPath, $"{model.FileId}{model.Extension}");

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    file.CopyTo(stream);
                }

                model.FilePath = $"/uploads/{folder}/{model.FileId}{model.Extension}";
                return model;
            }
            catch (Exception ex)
            {
                throw new Exception("Error saving file: " + ex.Message, ex);
            }
        }
    }



}
