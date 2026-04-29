using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace WEB_Nangcao.Models // Lưu ý: Nếu tên project của bạn khác, hãy đổi chữ WEB_Nangcao cho khớp nhé
{
    // Class hứng toàn bộ cục JSON
    public class AiSearchResponse
    {
        [JsonPropertyName("success")]
        public bool Success { get; set; }

        [JsonPropertyName("isChitChat")]
        public bool IsChitChat { get; set; } 

        [JsonPropertyName("message")]
        public string Message { get; set; } 

        [JsonPropertyName("data")]
        public List<AiProductResult> Data { get; set; }
    }

    // Class hứng danh sách sản phẩm bên trong
    public class AiProductResult
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }

        [JsonPropertyName("score")]
        public double Score { get; set; }
    }
}