<#--
NRC mega menu: renders the NRC Main Menu as the design kit's header navigation and phone menu.
Top level items with children open a panel; node items inside a panel become titled groups; a tel: link becomes the help line.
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

<#assign searchURL = themeDisplay.getPathFriendlyURLPublic() + themeDisplay.getScopeGroup().getFriendlyURL() + "/search">

<#macro link item>
	<#local d = itemDesc(item)>
	<a href="${href(item)}"${ext(item)}><b>${item.getName()?html}${arr}</b><#if d?has_content><span>${d?html}</span></#if></a>
</#macro>

<#if entries?has_content>
<nav class="nav" aria-label="Main" data-nrc-to="nav"><span class="hl" aria-hidden="true"></span>
<#list entries as top>
	<#assign kids = top.getChildren()>
	<#if !kids?has_content>
		<a href="${href(top)}"<#if top.isSelected()> aria-current="page"</#if>>${top.getName()?html}</a>
	<#else>
		<#assign groups = 0>
		<#list kids as k><#if isNode(k)><#assign groups = groups + 1></#if></#list>
		<div class="dd"><button type="button"<#if !isNode(top)> data-href="${href(top)}"</#if> aria-expanded="false" aria-haspopup="true">${top.getName()?html}<svg class="chev" viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M0.75 6.375L12 17.625L23.25 6.375"></path></svg></button>
		<div class="dd-panel<#if groups gt 0> dd-panel--grp dd-panel--g${groups}</#if>">
			<#if !isNode(top)>
				<#assign d = itemDesc(top)>
				<a class="dd-ov" href="${href(top)}"><b>${top.getName()?html} overview${arr}</b><#if d?has_content><span>${d?html}</span></#if></a>
			</#if>
			<#list kids as k>
				<#if isNode(k)>
					<div class="dd-grp"><p class="dd-grp__h">${k.getName()?html}</p><#list k.getChildren() as g><@link item=g /></#list></div>
				<#elseif !href(k)?starts_with("tel:")>
					<@link item=k />
				</#if>
			</#list>
			<#list kids as k>
				<#if href(k)?starts_with("tel:")><div class="dd-help"><a href="${href(k)}"><span>${k.getName()?html}</span>${arr}</a></div></#if>
			</#list>
		</div></div>
	</#if>
</#list>
</nav>
<div class="menu" id="menu" data-nrc-to="menu"><form role="search" action="${searchURL}" method="get"><svg class="" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg><input name="q" type="search" autocomplete="off" placeholder="Search this website" aria-label="Search this website"></form>
<#list entries as top>
	<#if isNode(top)>
		<#list top.getChildren() as k>
			<#if isNode(k) && k.getChildren()?has_content>
				<a class="sub" href="${href(k.getChildren()?first)}"><span>${k.getName()?html}</span>${arr}</a>
			</#if>
		</#list>
	<#else>
		<a href="${href(top)}"><span>${top.getName()?html}</span>${arr}</a>
	</#if>
</#list>
<div class="acts"><button type="button" class="btn" data-a11y>Accessibility<span class="disc">${arr}</span></button><button type="button" class="btn" data-lang>العربية<span class="disc">${arr}</span></button></div></div>
</#if>
