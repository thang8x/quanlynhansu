using System.Text.Encodings.Web;
using System.Text.RegularExpressions;
using System.Xml;
using System.Xml.Linq;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.Notifications;

namespace HrmsApi.Services.Notifications;

public sealed class NotificationTemplateRenderer
{
    private static readonly Regex Placeholder=new(@"\{\{([A-Za-z][A-Za-z0-9_]{0,63})\}\}",RegexOptions.Compiled,TimeSpan.FromSeconds(1));
    private static readonly HashSet<string> Tags=new("p div span h1 h2 h3 table thead tbody tfoot tr th td ul ol li a br strong em small img b i u hr".Split(' '),StringComparer.Ordinal);
    private static readonly HashSet<string> Attributes=new("href src title alt colspan rowspan width height".Split(' '),StringComparer.Ordinal);
    public RenderedEmail Render(string subject,string html,IReadOnlyDictionary<string,string> values,IReadOnlyCollection<string> allowedHosts)
    {
        if(string.IsNullOrWhiteSpace(subject)||string.IsNullOrWhiteSpace(html)||values is null||subject.Length>300||html.Length>NotificationConstants.MaxHtml||values.Count>64||values.Any(p=>p.Value is null||p.Value.Length>4000))throw new BusinessException(NotificationConstants.Validation);
        string Replace(string text,bool encode)=>Placeholder.Replace(text,m=>values.TryGetValue(m.Groups[1].Value,out var v)
            ?(encode?HtmlEncoder.Default.Encode(v):v):throw new BusinessException(NotificationConstants.Validation));
        var s=Replace(subject,false);var body=Replace(html,true);
        if(s.Length>300||s.Contains('\r')||s.Contains('\n')||body.Length>NotificationConstants.MaxHtml||s.Contains("{{")||body.Contains("{{"))throw new BusinessException(NotificationConstants.Validation);
        ValidateHtml(body,allowedHosts);
        return new(s,body);
    }
    public static void ValidateHtml(string html,IReadOnlyCollection<string> allowedHosts)
    {
        try
        {
            using var reader=XmlReader.Create(new StringReader("<root>"+html+"</root>"),new XmlReaderSettings {DtdProcessing=DtdProcessing.Prohibit,XmlResolver=null,MaxCharactersInDocument=NotificationConstants.MaxHtml+20});
            var document=XDocument.Load(reader);
            foreach(var element in document.Root!.Descendants())
            {
                if(element.Name.NamespaceName.Length!=0||!Tags.Contains(element.Name.LocalName))throw new BusinessException(NotificationConstants.Validation);
                foreach(var attr in element.Attributes())
                {
                    if(attr.Name.NamespaceName.Length!=0||!Attributes.Contains(attr.Name.LocalName))throw new BusinessException(NotificationConstants.Validation);
                    if(attr.Name.LocalName is "href" or "src")
                    {
                        if(!Uri.TryCreate(attr.Value,UriKind.Absolute,out var uri)||uri.Scheme!="https"||uri.UserInfo.Length!=0||!uri.IsDefaultPort
                            ||!allowedHosts.Contains(uri.IdnHost,StringComparer.OrdinalIgnoreCase))throw new BusinessException(NotificationConstants.Validation);
                    }
                }
            }
        }
        catch(XmlException){throw new BusinessException(NotificationConstants.Validation);}
    }
}
