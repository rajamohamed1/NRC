<#--
NRC footer menu: every top level node is a footer column (a node inside it adds a second heading);
top level links are the legal links under the footer.
-->
<#assign arr = '<svg class="arr" viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><g transform="translate(-0.5 0)"><path d="M0.75 12H23.25M12 23.25L23.25 12L12 0.75"></path></g></svg>'>
<#function isNode item><#return item.getURL()?starts_with("javascript") || !item.isBrowsable()></#function>
<#function itemDesc item>
	<#local d = "">
	<#attempt>
		<#local l = item.getLayout()!>
		<#if l?has_content><#local d = l.getDescription(locale)!""></#if>
	<#recover>
	</#attempt>
	<#return d>
</#function>
<#-- getURL() is absolute (http://host/web/nrc-website/...), and a tel: or mailto: URL item comes back with the host in front -->
<#function href item>
	<#local u = item.getURL()>
	<#if u?contains("tel:")><#return "tel:" + u?keep_after("tel:")></#if>
	<#if u?contains("mailto:")><#return "mailto:" + u?keep_after("mailto:")></#if>
	<#return u>
</#function>
<#function ext item>
	<#local u = href(item)>
	<#if u?starts_with("http") && !u?starts_with(themeDisplay.getPortalURL())><#return ' target="_blank" rel="noopener"'></#if>
	<#return "">
</#function>

<#if entries?has_content>
<#list entries as top>
	<#if isNode(top)>
		<div data-nrc-to="cols"><h2>${top.getName()?html}</h2><ul><#list top.getChildren() as c><#if !isNode(c)><li><a href="${href(c)}"${ext(c)}>${c.getName()?html}</a></li></#if></#list></ul>
		<#list top.getChildren() as c><#if isNode(c)><h2 class="foot__h2nd">${c.getName()?html}</h2><ul><#list c.getChildren() as g><li><a href="${href(g)}"${ext(g)}>${g.getName()?html}</a></li></#list></ul></#if></#list>
		</div>
	<#else>
		<a data-nrc-to="legal" href="${href(top)}"${ext(top)}>${top.getName()?html}</a>
	</#if>
</#list>
</#if>
