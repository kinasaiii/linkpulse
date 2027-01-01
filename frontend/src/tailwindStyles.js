const classStyles = {
  sidebar:
    'w-[248px] max-[1120px]:w-[220px] max-[680px]:w-[250px] fixed z-[5] flex flex-col [background:#fff] [border-right:1px_solid_#efeff5] pt-[27px] pb-4 px-4 left-0 right-auto inset-y-0 [@media_(max-width:_680px)]:w-[250px] [@media_(max-width:_680px)]:[transform:translateX(-101%)] [@media_(max-width:_680px)]:transition-transform [@media_(max-width:_680px)]:duration-200 [@media_(max-width:_680px)]:ease-[ease] [@media_(max-width:_680px)]:delay-0 [@media_(max-width:_680px)]:shadow-[15px_0_35px_#25263b16]',
  brand: 'flex items-center gap-2.5 h-9 px-2.5 py-0',
  'brand-mark':
    'w-8 h-8 grid place-items-center text-[white] [background:#7165e8] shadow-[0_5px_12px_#7165e83d] rounded-[10px] [&_svg]:w-[22px] [&_svg]:stroke-current [&_svg]:stroke-2 [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]',
  'brand-name':
    '[font:800_21px_"Manrope",sans-serif] tracking-[-1.1px] text-[#24253b] [&_span]:text-[color:#7165e8]',
  'profile-copy':
    'grid min-w-0 gap-[3px] [&_strong]:text-[length:12px] [&_strong]:font-bold [&_strong]:overflow-hidden [&_strong]:text-ellipsis [&_small]:text-[color:#8d90a5] [&_small]:text-[length:10px] [&_strong]:text-[length:11px] [&_small]:text-[length:9px] [&_small]:text-[length:12px] [&_strong]:text-[length:13px]',
  chevron:
    'w-[15px] h-[15px] fill-none stroke-[#989aad] stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]',
  'workspace-switcher': '[&>.chevron]:ml-auto',
  'nav-label':
    'text-[#a4a6b6] text-[length:9px] font-bold tracking-[1.1px] mt-0 mb-[11px] mx-2.5 text-[length:10px]',
  'primary-nav': 'grid gap-1',
  'nav-item':
    'flex items-center gap-3 min-h-[42px] text-[#777a91] text-[length:12px] font-medium [transition:background_0.18s,color_0.18s] px-[11px] py-0 rounded-lg hover:text-[color:#5d50d7] hover:[background:#f7f6ff] [&>svg]:w-[17px] [&>svg]:h-[17px] [&>svg]:flex-[0_0_17px] [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-[1.65] [&>svg]:[stroke-linecap:round] [&>svg]:[stroke-linejoin:round]',
  'nav-count':
    'text-[#8e91a4] [background:#f1f1f6] text-[length:10px] ml-auto px-[7px] py-[3px] rounded-md text-[length:12px]',
  'sidebar-bottom': 'mt-auto',
  'profile-button':
    'w-full flex items-center gap-[9px] [border-top:1px_solid_#f0f0f5] [background:transparent] text-left mt-auto pt-[13px] pb-0.5 px-1 border-0 border-none border-current',
  'profile-avatar':
    'w-8 h-8 flex-[0_0_32px] grid place-items-center text-[#a7604c] [background:#ffe7dc] text-[length:10px] font-bold rounded-[50%]',
  topbar:
    'h-[68px] flex items-center justify-between [border-bottom:1px_solid_#ededf3] [background:#fff] px-[42px] py-0 [@media_(max-width:_1120px)]:px-7 [@media_(max-width:_680px)]:h-[58px] [@media_(max-width:_680px)]:px-[17px] [@media_(max-width:_680px)]:py-0',
  breadcrumbs:
    'flex items-center gap-2.5 text-[#9a9cad] text-[length:11px] [&_strong]:text-[#45475e] [&_strong]:font-semibold [@media_(max-width:_680px)]:text-[length:10px] [@media_(max-width:_680px)]:ml-[11px] [@media_(max-width:_680px)]:mr-auto [&_span:first-child]:[@media_(max-width:_390px)]:hidden text-[length:12px]',
  'breadcrumb-divider': 'text-[#c4c5d0] [@media_(max-width:_390px)]:hidden',
  'topbar-actions':
    'flex items-center gap-[18px] [@media_(max-width:_680px)]:gap-[7px]',
  'auth-topbar-link':
    '[background:transparent] text-[#6659db] text-[length:11px] font-semibold cursor-pointer whitespace-nowrap px-0 py-[7px] border-0 border-none border-current [@media_(max-width:_680px)]:text-[length:10px]',
  'auth-topbar-button':
    'min-h-[31px] text-[length:10px] whitespace-nowrap [@media_(max-width:_680px)]:min-h-[29px] [@media_(max-width:_680px)]:text-[length:9px] [@media_(max-width:_680px)]:px-2 [@media_(max-width:_680px)]:py-0',
  'signed-in-email':
    'max-w-[180px] overflow-hidden text-[#77798f] text-[length:11px] text-ellipsis whitespace-nowrap [@media_(max-width:_680px)]:hidden',
  'icon-button':
    'relative grid w-8 h-8 place-items-center [background:transparent] text-[#77798f] cursor-pointer border-0 border-none border-current [&_svg]:w-[18px] [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.6] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]',
  'mobile-menu':
    'hidden [@media_(max-width:_680px)]:grid [@media_(max-width:_680px)]:w-[30px] [@media_(max-width:_680px)]:h-[30px] [@media_(max-width:_680px)]:place-items-center [@media_(max-width:_680px)]:[background:transparent] [@media_(max-width:_680px)]:text-[#65677e] [@media_(max-width:_680px)]:cursor-pointer [@media_(max-width:_680px)]:p-0 [@media_(max-width:_680px)]:border-0 [@media_(max-width:_680px)]:border-none [@media_(max-width:_680px)]:border-current [&_svg]:[@media_(max-width:_680px)]:w-5 [&_svg]:[@media_(max-width:_680px)]:fill-none [&_svg]:[@media_(max-width:_680px)]:stroke-current [&_svg]:[@media_(max-width:_680px)]:stroke-[1.7] [&_svg]:[@media_(max-width:_680px)]:[stroke-linecap:round]',
  'welcome-row':
    'flex items-end justify-between mb-6 [@media_(max-width:_680px)]:items-start [@media_(max-width:_680px)]:gap-[15px] [@media_(max-width:_390px)]:gap-[7px] [@media_(max-width:_680px)]:flex-wrap',
  eyebrow:
    'flex items-center gap-[7px] text-[#8d8fa2] text-[length:9px] font-bold tracking-[1px] mt-0 mb-2.5 mx-0',
  'live-dot':
    'w-1.5 h-1.5 [background:#69c5a1] shadow-[0_0_0_3px_#e6f7f0] rounded-[50%]',
  wave: 'inline-block text-[#efb957] text-[length:19px] [transform:rotate(20deg)]',
  'welcome-subtitle':
    'text-[#9092a4] text-[length:12px] m-0 [@media_(max-width:_680px)]:max-w-[260px] [@media_(max-width:_680px)]:text-[length:10px] [@media_(max-width:_680px)]:leading-normal',
  'date-filter':
    'flex items-center gap-[9px] border [background:white] text-[#666980] text-[length:10px] cursor-pointer px-[11px] py-[9px] rounded-lg border-solid border-[#e8e8f0] [&>svg]:first:w-[15px] [&>svg]:first:h-[15px] [&>svg]:first:fill-none [&>svg]:first:stroke-[#8d8fa2] [&>svg]:first:stroke-[1.5] [&>svg]:first:[stroke-linecap:round] [&>svg]:first:[stroke-linejoin:round] [&_.chevron]:w-3 [&_.chevron]:h-3 [@media_(max-width:_680px)]:gap-1.5 [@media_(max-width:_680px)]:text-[length:0] [@media_(max-width:_680px)]:p-2 [@media_(max-width:_390px)]:mt-[5px] [&>svg]:[@media_(max-width:_680px)]:first:w-4 [&>svg]:[@media_(max-width:_680px)]:first:h-4 [&_.chevron]:[@media_(max-width:_680px)]:hidden [@media_(max-width:_680px)]:text-[length:11px] [@media_(max-width:_680px)]:mt-0 [&_.chevron]:[@media_(max-width:_680px)]:block text-[length:12px]',
  'select-button':
    'flex items-center gap-[9px] border [background:white] text-[#666980] text-[length:10px] cursor-pointer px-[11px] py-[9px] rounded-lg border-solid border-[#e8e8f0] [&_.chevron]:w-3 [&_.chevron]:h-3 text-[length:9px] px-[9px] py-[7px] [&_.chevron]:ml-[3px] text-[length:12px]',
  'stats-grid':
    'grid grid-cols-2 gap-4 [@media_(max-width:_900px)]:grid-cols-2 [@media_(max-width:_680px)]:gap-2.5 [@media_(max-width:_390px)]:gap-2',
  'stat-card':
    'border [background:#fff] shadow-[0_2px_6px_#25263b05] rounded-[11px] border-solid border-[#ededf3] min-h-[168px] relative overflow-hidden pt-4 pb-[13px] px-[17px] [@media_(max-width:_680px)]:p-[13px] [@media_(max-width:_680px)]:min-h-32 [@media_(max-width:_390px)]:p-[11px]',
  panel:
    'border [background:#fff] shadow-[0_2px_6px_#25263b05] rounded-[11px] border-solid border-[#ededf3] px-[18px] py-[17px] [@media_(max-width:_680px)]:p-3.5',
  'stat-top': 'flex items-center justify-between',
  'stat-value-row':
    'flex items-center justify-between justify-start gap-[11px] mt-2 [@media_(max-width:_390px)]:gap-[7px]',
  'stat-label':
    'text-[#77798e] text-[length:11px] font-medium [@media_(max-width:_680px)]:text-[length:10px] text-[length:12px] text-[length:13px]',
  'stat-icon':
    'w-[29px] h-[29px] grid place-items-center rounded-[9px] [&_svg]:w-4 [&_svg]:h-4 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]',
  'stat-value':
    '[font:800_25px_"Manrope",sans-serif] tracking-[-0.7px] text-[#27283d] [@media_(max-width:_680px)]:text-[length:22px] [@media_(max-width:_390px)]:text-[length:20px]',
  'value-unit': 'text-[length:19px]',
  'stat-change':
    'inline-flex items-center gap-0.5 text-[length:9px] font-bold [&_svg]:w-3 [&_svg]:h-3 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.5] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] text-[length:12px]',
  'stat-caption':
    'text-[#a0a1b0] text-[length:9px] mt-[3px] mb-0 mx-0 text-[length:12px] text-[length:11px]',
  'mini-chart':
    'absolute h-10 bottom-0 inset-x-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:overflow-visible',
  'chart-area': 'fill-[url(#none)] opacity-[0.14]',
  'chart-purple': '[&_.chart-area]:fill-[#8276ed]',
  'chart-line':
    'fill-none stroke-[#8174ec] stroke-2 [vector-effect:non-scaling-stroke]',
  'stat-bottom-note':
    'flex items-center gap-1.5 text-[#8f91a3] text-[length:9px] mt-4 text-[length:12px]',
  'tiny-link-icon':
    'grid w-4 h-4 place-items-center text-[#d69950] [background:#fff5e8] text-[length:12px] rounded-[5px]',
  'trend-bars':
    'h-[17px] flex items-end gap-0.5 [&_i]:w-[3px] [&_i]:[background:#b6addf] [&_i]:rounded-[3px_3px_0_0] [&_i:nth-child(1)]:h-1.5 [&_i:nth-child(2)]:h-2.5 [&_i:nth-child(3)]:h-[7px] [&_i:nth-child(4)]:h-[13px] [&_i:nth-child(5)]:h-[9px] [&_i:nth-child(6)]:h-[15px] [&_i:nth-child(7)]:h-[11px] [&_i:nth-child(8)]:h-[17px] [&_i:nth-child(8)]:[background:#8174ec]',
  'content-grid':
    'grid grid-cols-[minmax(0,1.7fr)_minmax(270px,0.9fr)] gap-4 mt-[17px] [&>.panel]:min-w-0 [&>.analytics-loading]:col-span-full [&>.links-load-error]:col-span-full [@media_(max-width:_1120px)]:grid-cols-[minmax(0,1.45fr)_minmax(240px,0.9fr)] [@media_(max-width:_900px)]:grid-cols-[1fr]',
  'panel-header':
    'flex items-start justify-between gap-3 [&_h2]:[font:700_13px_"Manrope",sans-serif] [&_h2]:tracking-[-0.2px] [&_h2]:mt-0 [&_h2]:mb-1 [&_h2]:mx-0 [&_p]:text-[#999bad] [&_p]:text-[length:10px] [&_p]:m-0 [&_p]:text-[length:12px] [&_h2]:text-[length:16px]',
  'chart-legend':
    'flex items-center justify-between mt-[18px] mb-px mx-0 [&>span]:flex [&>span]:items-center [&>span]:gap-1.5 [&>span]:text-[#9294a6] [&>span]:text-[length:9px] [&>strong]:flex [&>strong]:items-center [&>strong]:gap-2 [&>strong]:[font:700_14px_"Manrope",sans-serif] [&>span]:text-[length:12px] [@media_(max-width:_480px)]:mt-3',
  'legend-dot': 'w-[7px] h-[7px] [background:#776ae9] rounded-[50%]',
  'activity-chart':
    'flex flex-col h-[152px] pt-[13px] [@media_(max-width:_480px)]:h-[118px] [@media_(max-width:_480px)]:pt-2',
  'y-axis':
    'w-8 flex flex-col justify-between text-[#a3a5b3] text-[length:8px] text-right pb-5 text-[length:12px]',
  plot: 'relative flex-1 min-w-0 [&>svg]:absolute [&>svg]:w-full [&>svg]:h-[calc(100%_-_20px)] [&>svg]:overflow-visible [&>svg]:top-0 [&>svg]:bottom-5 [&>svg]:inset-x-0',
  'grid-lines':
    'absolute flex flex-col justify-between top-0 bottom-5 inset-x-0 [&_i]:block [&_i]:[border-top:1px_dashed_#ededf3]',
  'activity-area': 'fill-[url(#area-fill)]',
  'activity-line':
    'fill-none stroke-[#786bee] stroke-[2.5] [vector-effect:non-scaling-stroke]',
  'chart-point':
    'fill-[white] stroke-[#7769e9] stroke-[3] [vector-effect:non-scaling-stroke]',
  'x-axis':
    'absolute flex justify-between text-[#a3a5b3] text-[length:8px] bottom-0 inset-x-0 text-[length:12px]',
  'sources-panel': 'px-[18px] [@media_(max-width:_900px)]:min-h-[auto]',
  'device-total':
    'flex items-baseline gap-[7px] mt-5 [&_strong]:[font:800_22px_"Manrope",sans-serif] [&_strong]:tracking-[-0.6px] [&_span]:text-[#a1a2b1] [&_span]:text-[length:9px] [&_span]:text-[length:12px]',
  'device-bar':
    'flex gap-[3px] h-[7px] overflow-hidden mt-[13px] mb-[15px] mx-0 rounded-[5px] [&_span]:rounded',
  'device-mobile': 'w-[58%] [background:#796ded]',
  'device-desktop': 'w-[32%] [background:#ada5f5]',
  'device-tablet': 'flex-1 [background:#e0ddfa]',
  'device-list': 'grid gap-[11px]',
  'device-item':
    'grid grid-cols-[1fr_36px_39px] items-center text-[length:9px] [&>strong]:text-[#45475e] [&>strong]:text-[length:9px] [&>strong]:text-right text-[length:12px]',
  'device-label': 'flex items-center gap-[7px] text-[#77798c]',
  'device-dot': 'w-[7px] h-[7px] rounded-[50%]',
  'dot-mobile': '[background:#796ded]',
  'dot-desktop': '[background:#ada5f5]',
  'dot-tablet': '[background:#e0ddfa]',
  'device-count': 'text-[#a0a1b0] text-right',
  'text-link':
    'inline-block text-[#6e61e0] text-[length:9px] font-bold mt-4 [&_span]:text-[length:13px] [&_span]:ml-1 text-[length:12px]',
  'links-panel':
    'overflow-hidden mt-[17px] pt-[17px] pb-0 px-0 [@media_(max-width:_680px)]:pt-[15px] [@media_(max-width:_680px)]:pb-0 [@media_(max-width:_680px)]:px-0',
  'links-header':
    'items-center px-[18px] py-0 [@media_(max-width:_680px)]:px-3.5 [@media_(max-width:_680px)]:py-0 [&_.panel-header_p]:[@media_(max-width:_680px)]:max-w-[210px] [&_.panel-header_p]:[@media_(max-width:_680px)]:leading-normal [&_.primary-button]:[@media_(max-width:_680px)]:text-[length:9px] [&_.primary-button]:[@media_(max-width:_680px)]:px-[9px] [&_.primary-button]:[@media_(max-width:_680px)]:py-0 [&_.primary-button]:text-[length:12px]',
  'primary-button':
    'inline-flex items-center justify-center gap-[7px] min-h-[34px] text-white [background:#7165e8] shadow-[0_3px_7px_#7165e82a] text-[length:10px] font-semibold cursor-pointer [transition:background_0.15s,transform_0.15s] px-3 py-0 rounded-[7px] border-0 border-none border-current hover:[background:#6256d7] hover:[transform:translateY(-1px)] [&_svg]:w-[15px] [&_svg]:h-[15px] [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.8] [&_svg]:[stroke-linecap:round] disabled:opacity-70 disabled:cursor-wait disabled:transform-none',
  'table-toolbar':
    'flex items-center justify-between gap-3 [border-bottom:1px_solid_#eeeef4] mt-[18px] px-[18px] py-0 [@media_(max-width:_680px)]:items-start [@media_(max-width:_680px)]:flex-col [@media_(max-width:_680px)]:gap-2 [@media_(max-width:_680px)]:pt-0 [@media_(max-width:_680px)]:pb-2.5 [@media_(max-width:_680px)]:px-3.5',
  tabs: 'flex items-center gap-[18px] [@media_(max-width:_680px)]:gap-4',
  tab: 'relative flex items-center gap-1.5 h-9 [background:transparent] text-[#9698aa] text-[length:9px] cursor-pointer whitespace-nowrap p-0 border-0 border-none border-current [&_span]:text-[#8f90a1] [&_span]:[background:#f2f2f7] [&_span]:rounded [&_span]:text-[length:8px] [&_span]:px-[5px] [&_span]:py-0.5 text-[length:12px]',
  'search-box':
    'h-[29px] flex items-center gap-1.5 border [background:white] px-2 py-0 rounded-md border-solid border-[#ececf2] [&>svg]:w-[13px] [&>svg]:h-[13px] [&>svg]:flex-[0_0_13px] [&>svg]:fill-none [&>svg]:stroke-[#a0a2b1] [&>svg]:stroke-[1.5] [&>svg]:[stroke-linecap:round] [&_input]:w-[146px] [&_input]:min-w-0 [&_input]:[outline:0] [&_input]:text-[#45475e] [&_input]:text-[length:9px] [&_input]:border-0 [&_input]:border-none [&_input]:border-current [&_input]:placeholder:text-[#a5a6b4] [&_kbd]:border [&_kbd]:text-[#aaaaba] [&_kbd]:[font:8px_"DM_Sans",sans-serif] [&_kbd]:whitespace-nowrap [&_kbd]:px-1 [&_kbd]:py-0.5 [&_kbd]:rounded-[3px] [&_kbd]:border-solid [&_kbd]:border-[#ededf2] [@media_(max-width:_680px)]:w-full [&_input]:[@media_(max-width:_680px)]:flex-1 [&_input]:text-[length:12px] [&_kbd]:text-[length:10px]',
  'table-wrap':
    'relative min-h-[220px] overflow-x-auto [@media_(max-width:_680px)]:min-h-[210px]',
  'links-table':
    '[@media_(max-width:_680px)]:[table-layout:fixed] max-[680px]:!min-w-[700px] [&_th]:whitespace-nowrap [&_th:nth-child(3)]:[@media_(max-width:_680px)]:invisible [&_td:nth-child(3)]:[@media_(max-width:_680px)]:invisible',
  'links-col-link': '[@media_(max-width:_680px)]:[width:38%]',
  'links-col-clicks': '[@media_(max-width:_680px)]:[width:14%]',
  'links-col-created': '[@media_(max-width:_680px)]:[width:0]',
  'links-col-status': '[@media_(max-width:_680px)]:[width:20%]',
  'links-col-actions': '[@media_(max-width:_680px)]:[width:28%]',
  'link-cell':
    'flex items-center gap-2.5 min-w-[230px] [@media_(max-width:_1120px)]:min-w-[205px] [@media_(max-width:_680px)]:min-w-0 [&_.link-favicon]:[@media_(max-width:_680px)]:hidden [&_.link-info]:[@media_(max-width:_680px)]:min-w-0',
  'link-favicon':
    'w-[29px] h-[29px] flex-[0_0_29px] grid place-items-center border [background:#fff] rounded-lg border-solid border-[#eeeeF4] [&_svg]:w-[15px] [&_svg]:h-[15px] [&_svg]:fill-none [&_svg]:stroke-[#8275e8] [&_svg]:stroke-[1.6] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]',
  'link-info': 'grid gap-1 gap-[5px]',
  'short-link':
    'max-w-[265px] overflow-hidden text-[#55576d] text-[length:9px] font-bold text-ellipsis text-[length:12px]',
  'destination-link':
    'max-w-[265px] overflow-hidden text-[#a0a2b0] text-[length:8px] text-ellipsis text-[length:12px] text-[length:11px]',
  'clicks-cell': 'inline-flex items-center gap-1.5 text-[#45475e] font-bold',
  'click-mini':
    'w-[31px] h-[15px] [&_path]:fill-none [&_path]:stroke-[#8a7deb] [&_path]:stroke-[1.5]',
  status:
    'inline-flex items-center gap-[5px] text-[length:8px] font-semibold px-[7px] py-1 rounded-[5px] before:w-[5px] before:h-[5px] before:[background:currentColor] before:content-[""] before:rounded-[50%] text-[length:12px] text-[length:11px]',
  'status-active': 'text-[#3a9d77] [background:#eaf8f1]',
  'status-expiring': 'text-[#cf9450] [background:#fff6e8]',
  'status-expired': 'text-[#9698a9] [background:#f2f2f6]',
  'row-actions': 'inline-flex gap-1 [@media_(max-width:_680px)]:gap-2',
  'row-action':
    'w-[26px] h-[26px] inline-grid place-items-center [background:transparent] text-[#999bad] cursor-pointer rounded-md border-0 border-none border-current hover:text-[#6558dc] hover:[background:#f4f2ff] [&_svg]:w-3.5 [&_svg]:h-3.5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.5] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]',
  'delete-row-action': 'hover:text-[#b54856] hover:[background:#fff0f1]',
  'qr-row-action':
    'w-auto inline-flex items-center gap-[5px] text-[#6659db] text-[length:9px] font-semibold whitespace-nowrap px-[7px] py-0 [@media_(max-width:_680px)]:w-[26px] [@media_(max-width:_680px)]:justify-center [@media_(max-width:_680px)]:px-0 [&_span]:[@media_(max-width:_680px)]:hidden',
  'empty-state':
    'min-h-[190px] flex-col items-center justify-center gap-[7px] text-[#9698aa] text-[length:10px] flex [&_strong]:text-[#55576d] [&_strong]:text-[length:11px]',
  'empty-icon':
    'w-8 h-8 grid place-items-center [background:#f4f2ff] text-[#7165e8] mb-[3px] rounded-[9px] [&_svg]:w-[17px] [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.5] [&_svg]:[stroke-linecap:round]',
  'table-footer':
    'min-h-[42px] flex items-center justify-between [border-top:1px_solid_#eeeef4] text-[#a0a1b0] text-[length:9px] px-[18px] py-0 [@media_(max-width:_680px)]:px-3.5 [@media_(max-width:_680px)]:py-0 text-[length:12px]',
  'view-all-button':
    '[background:transparent] text-[#685bdc] text-[length:9px] font-bold cursor-pointer border-0 border-none border-current [&_span]:text-[length:13px] [&_span]:ml-[3px] text-[length:12px]',
  'page-footer':
    'flex justify-between text-[#a6a7b5] text-[length:9px] mt-[19px] [@media_(max-width:_680px)]:text-[length:8px] text-[length:12px] text-[length:11px]',
  'footer-heart': 'text-[#e58b98]',
  'sr-only':
    'absolute w-px h-px overflow-hidden [clip:rect(0,0,0,0)] whitespace-nowrap',
  'modal-backdrop':
    'fixed z-20 grid place-items-center [background:#24243b66] [backdrop-filter:blur(3px)] p-5 inset-0 hidden',
  'create-modal':
    'w-[min(100%,460px)] border [background:white] shadow-[0_22px_65px_#24243b30] animate-[modal-in_0.18s_ease-out] p-[23px] rounded-[14px] border-solid border-[#eeeef5]',
  'auth-modal':
    'w-[min(100%,440px)] border [background:white] shadow-[0_22px_65px_#24243b30] animate-[modal-in_0.18s_ease-out] p-[25px] rounded-[14px] border-solid border-[#eeeef5]',
  'modal-heading':
    'flex justify-between items-start mb-[22px] [&>div]:flex [&>div]:gap-[11px] [&>div]:items-center [&_h2]:[font:700_15px_"Manrope",sans-serif] [&_h2]:mt-0 [&_h2]:mb-1 [&_h2]:mx-0 [&_p]:text-[#9597a8] [&_p]:text-[length:10px] [&_p]:m-0',
  'modal-icon':
    'grid w-[38px] h-[38px] place-items-center text-[#7165e8] [background:#f1efff] rounded-[10px] [&_svg]:w-5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.6] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]',
  'modal-close':
    'w-[27px] h-[27px] [background:#f7f7fa] text-[#85879a] text-[length:20px] cursor-pointer rounded-md border-0 border-none border-current',
  'field-label':
    'block text-[#55576d] text-[length:10px] font-bold mt-0 mb-[7px] mx-0 [&>span]:first:text-[#e17883] [&_.optional]:text-[#a0a2b0] [&_.optional]:text-[length:9px] [&_.optional]:font-normal text-[length:12px]',
  optional: 'text-[#a0a2b0] text-[length:9px] font-normal',
  'input-with-icon':
    'flex items-center gap-2 h-[39px] border mb-[17px] px-[11px] py-0 rounded-[7px] border-solid border-[#e8e8f0] shadow-[0_0_0_3px_#7165e812] border-[#9b91f0] [&_svg]:w-4 [&_svg]:h-4 [&_svg]:flex-[0_0_16px] [&_svg]:fill-none [&_svg]:stroke-[#999bad] [&_svg]:stroke-[1.5] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&_input]:w-full [&_input]:min-w-0 [&_input]:[outline:0] [&_input]:text-[#45475e] [&_input]:[background:transparent] [&_input]:text-[length:10px] [&_input]:border-0 [&_input]:border-none [&_input]:border-current [&_input::placeholder]:text-[#b0b1bd] [&_input]:text-[length:12px]',
  'slug-input':
    'shadow-[0_0_0_3px_#7165e812] border-[#9b91f0] [&_input]:w-full [&_input]:min-w-0 [&_input]:[outline:0] [&_input]:text-[#45475e] [&_input]:[background:transparent] [&_input]:text-[length:10px] [&_input]:border-0 [&_input]:border-none [&_input]:border-current [&_input::placeholder]:text-[#b0b1bd] flex items-center h-[39px] border text-[#7064dc] text-[length:10px] mb-2.5 px-[11px] py-0 rounded-[7px] border-solid border-[#e8e8f0] [&_input]:pl-[3px] text-[length:12px]',
  'expiration-toggle':
    'w-full flex items-center gap-2 [background:transparent] text-[#686a80] text-[length:10px] font-semibold text-left cursor-pointer px-0 py-2.5 border-0 border-none border-current [&>svg]:first:w-[15px] [&>svg]:first:h-[15px] [&>svg]:first:fill-none [&>svg]:first:stroke-[#85879a] [&>svg]:first:stroke-[1.5] [&>svg]:first:[stroke-linecap:round] [&_.chevron]:transition-transform [&_.chevron]:duration-150 [&_.chevron]:ease-[ease] [&_.chevron]:delay-0 [&_.chevron]:ml-auto [&[aria-expanded="true"]_.chevron]:[transform:rotate(180deg)] text-[length:12px]',
  'expiration-fields':
    'grid grid-cols-[1fr_1fr] gap-[11px] pt-1 pb-3 px-0 hidden [&_label]:grid [&_label]:gap-1.5 [&_label]:text-[#77798c] [&_label]:text-[length:9px] [&_input]:w-full [&_input]:h-[35px] [&_input]:border [&_input]:text-[#55576d] [&_input]:text-[length:9px] [&_input]:px-2 [&_input]:py-0 [&_input]:rounded-md [&_input]:border-solid [&_input]:border-[#e8e8f0] [&_label]:text-[length:12px] [&_input]:text-[length:12px] [&_label]:text-[length:11px]',
  'form-error':
    'text-[#b54856] [background:#fff0f1] text-[length:10px] mx-0 my-2 px-2.5 py-2 rounded-md block',
  'modal-actions':
    'flex justify-end gap-2 [border-top:1px_solid_#f0f0f5] mt-[18px] pt-[15px]',
  'cancel-button':
    'border [background:white] text-[#77798c] text-[length:10px] cursor-pointer px-3 py-0 rounded-[7px] border-solid border-[#e8e8f0] text-[length:12px]',
  'auth-tabs':
    'grid grid-cols-[1fr_1fr] gap-1 [background:#f6f6fa] -mt-1 mb-5 mx-0 p-1 rounded-lg',
  'auth-tab':
    'min-h-[34px] [background:transparent] text-[#85879a] text-[length:11px] cursor-pointer rounded-md border-0 border-none border-current',
  'auth-input':
    'h-10 border mb-3.5 px-[11px] py-0 rounded-[7px] border-solid border-[#e8e8f0] focus-within:shadow-[0_0_0_3px_#7165e812] focus-within:border-[#9b91f0] [&_input]:w-full [&_input]:h-full [&_input]:[outline:0] [&_input]:text-[#45475e] [&_input]:[background:transparent] [&_input]:text-[length:11px] [&_input]:border-0 [&_input]:border-none [&_input]:border-current [&_input]:placeholder:text-[#b0b1bd]',
  'auth-submit': 'w-full min-h-10 text-[length:11px] mt-[3px]',
  'auth-notice':
    'text-[#795f20] [background:#fff8e8] text-[length:10px] leading-normal mt-0 mb-3 mx-0 px-2.5 py-[9px] rounded-[7px]',
  'auth-switch':
    'text-[#898b9d] text-[length:10px] text-center mt-[17px] mb-0 mx-0 [&_button]:[background:transparent] [&_button]:text-[#6659db] [&_button]:text-[length:inherit] [&_button]:font-bold [&_button]:cursor-pointer [&_button]:p-0 [&_button]:border-0 [&_button]:border-none [&_button]:border-current',
  toast:
    'fixed z-30 flex items-center gap-2 max-w-[calc(100vw_-_32px)] border [background:#fff] shadow-[0_8px_30px_#29284714] text-[#4b8268] text-[length:11px] opacity-0 pointer-events-none [transform:translateY(8px)] [transition:opacity_0.2s,transform_0.2s] px-[15px] py-[11px] rounded-[9px] border-solid border-[#dfede5] right-[25px] bottom-6 before:w-[7px] before:h-[7px] before:flex-[0_0_7px] before:[background:#4eb487] before:content-[""] before:rounded-[50%] text-[length:12px]',
  'sidebar-backdrop':
    'hidden [@media_(max-width:_680px)]:fixed [@media_(max-width:_680px)]:z-[4] [@media_(max-width:_680px)]:block [@media_(max-width:_680px)]:[background:#24243b55] [@media_(max-width:_680px)]:border-0 [@media_(max-width:_680px)]:border-none [@media_(max-width:_680px)]:border-current [@media_(max-width:_680px)]:inset-0',
  'source-breakdowns':
    '[@media_(max-width:_900px)]:grid-cols-[1fr] grid gap-2 mt-3.5 [&_.analytics-breakdown]:min-w-0 [&_.analytics-breakdown]:p-2 [&_.analytics-breakdown_h3]:mb-[6px] [&_.analytics-breakdown-list]:gap-[4px] [&_.analytics-breakdown-row]:gap-y-[3px] max-[680px]:!grid-cols-2 max-[360px]:!grid-cols-1',
  'source-breakdown-compact':
    '[&_.analytics-breakdown-row]:[@media_(max-width:_680px)]:grid-cols-[minmax(0,1fr)_34px]',
  'source-breakdown-country': '[@media_(max-width:_680px)]:col-span-full',
  'workspace-copy': '[&_strong]:text-[length:13px]',
  'analytics-modal':
    'w-[min(100%,850px)] max-h-[calc(100vh_-_40px)] overflow-y-auto border [background:white] shadow-[0_22px_65px_#24243b30] animate-[modal-in_0.18s_ease-out] p-6 rounded-[14px] border-solid border-[#eeeef5] [&_.modal-heading]:mb-[17px] [&_.modal-heading_h2]:text-[length:16px] [@media_(max-width:_680px)]:max-h-[calc(100vh_-_24px)] [@media_(max-width:_680px)]:p-[17px]',
  'analytics-demo-note':
    'border text-[#826a2d] [background:#fffaf0] text-[length:10px] leading-normal mb-[15px] px-[11px] py-[9px] rounded-[7px] border-solid border-[#f0e8ca]',
  'analytics-summary':
    'grid grid-cols-[1fr_1fr] gap-3 mb-[15px] [&>div]:flex [&>div]:items-center [&>div]:justify-between [&>div]:min-h-[62px] [&>div]:border [&>div]:px-3.5 [&>div]:py-3 [&>div]:rounded-[9px] [&>div]:border-solid [&>div]:border-[#ededf3] [&>div_>_span]:first:text-[#85879a] [&>div_>_span]:first:text-[length:11px] [&>div_>_strong]:text-[#292a40] [&>div_>_strong]:[font:800_19px_"Manrope",sans-serif] [&_.status]:[font:600_10px_"DM_Sans",sans-serif]',
  'analytics-trend-panel':
    'border [background:#fff] p-[15px] rounded-[9px] border-solid border-[#ededf3]',
  'analytics-breakdown':
    'border [background:#fff] p-[15px] rounded-[9px] border-solid border-[#ededf3] [&_h3]:text-[#3f4159] [&_h3]:[font:700_13px_"Manrope",sans-serif] [&_h3]:mt-0 [&_h3]:mb-1 [&_h3]:mx-0 min-w-0 p-[13px] [&_h3]:mb-[13px] [@media_(max-width:_680px)]:px-3.5 [@media_(max-width:_680px)]:py-[13px]',
  'analytics-section-heading':
    'flex justify-between items-center gap-3 [&_h3]:text-[#3f4159] [&_h3]:[font:700_12px_"Manrope",sans-serif] [&_h3]:mt-0 [&_h3]:mb-1 [&_h3]:mx-0 [&_p]:text-[#999bad] [&_p]:text-[length:10px] [&_p]:m-0 [&>strong]:text-[#34354c] [&>strong]:[font:800_16px_"Manrope",sans-serif] [&>strong]:whitespace-nowrap [&>strong_small]:text-[#999bad] [&>strong_small]:[font:500_9px_"DM_Sans",sans-serif]',
  'link-trend-chart':
    'relative h-[155px] mt-3.5 pb-[18px] [&>svg]:w-full [&>svg]:h-[calc(100%_-_18px)] [&>svg]:overflow-visible',
  'link-trend-grid':
    'stroke-[#ededf3] [stroke-dasharray:4_4] stroke-1 [vector-effect:non-scaling-stroke]',
  'link-trend-area': 'fill-[url(#link-trend-fill)]',
  'link-trend-line':
    'fill-none stroke-[#786bee] stroke-[2.5] [vector-effect:non-scaling-stroke]',
  'link-trend-point':
    'fill-[white] stroke-[#7769e9] stroke-2 [vector-effect:non-scaling-stroke]',
  'link-trend-days':
    'absolute flex justify-between text-[#a3a5b3] text-[length:9px] bottom-0 inset-x-0',
  'analytics-breakdowns':
    'grid grid-cols-3 gap-3 mt-3 [@media_(max-width:_680px)]:grid-cols-[1fr]',
  'analytics-breakdown-list':
    'grid gap-[11px] [@media_(max-width:_680px)]:grid-cols-[1fr]',
  'analytics-breakdown-row':
    'grid grid-cols-[125px_60px] justify-start gap-[5px_8px] items-center [@media_(max-width:_680px)]:grid-cols-[125px_54px]',
  'analytics-breakdown-label':
    'flex items-center justify-start gap-1 min-w-0 text-[#77798c] text-[length:10px] [&_span:first-child]:overflow-hidden [&_span:first-child]:text-ellipsis [&_span:first-child]:whitespace-nowrap [&_strong]:text-[#55576d] [&_strong]:text-[length:10px] [&_strong]:shrink-0 [&_.analytics-breakdown-percent]:shrink-0',
  'analytics-breakdown-track':
    'h-[6px] overflow-hidden [background:#f0eff8] rounded-[5px] [&_span]:block [&_span]:h-full [&_span]:[background:#8174ec] [&_span]:rounded-[inherit]',
  'analytics-breakdown-percent':
    'text-[#9294a6] text-[length:10px] whitespace-nowrap',
  'analytics-modal-footer':
    'flex justify-end [border-top:1px_solid_#f0f0f5] mt-[15px] pt-3 [&_.cancel-button]:min-h-[33px]',
  'analytics-loading':
    'min-h-[210px] flex items-center justify-center gap-2.5 text-[#77798c] text-[length:11px] leading-normal text-left p-5',
  'analytics-no-data':
    'text-[#999bad] text-[length:10px] text-center m-0 px-0 py-[18px]',
  'link-error-page':
    'min-h-screen grid place-items-center [background:radial-gradient(ellipse_at_top,#f1efff_0%,#f7f8fc_55%)] p-6',
  'link-error-card':
    'w-[min(100%,460px)] flex flex-col items-center border [background:white] shadow-[0_16px_50px_#25263b0d] text-center pt-8 pb-[27px] px-[30px] rounded-2xl border-solid border-[#ededf3] [&_.brand]:p-0 [&_h1]:text-[length:21px] [&_h1]:mt-0 [&_h1]:mb-[9px] [&_h1]:mx-0 [&>p]:max-w-[340px] [&>p]:text-[#898b9d] [&>p]:text-[length:12px] [&>p]:leading-[1.7] [&>p]:mt-0 [&>p]:mb-5 [&>p]:mx-0 [&_.primary-button]:min-h-[39px] [&_.primary-button]:text-[length:11px] [&_.primary-button]:px-4 [&_.primary-button]:py-0 [@media_(max-width:_680px)]:pt-[27px] [@media_(max-width:_680px)]:pb-[22px] [@media_(max-width:_680px)]:px-5',
  'link-error-code':
    'text-[#a49cf0] [font:800_44px_"Manrope",sans-serif] tracking-[-2px] mt-[30px]',
  'link-error-icon':
    'w-14 h-14 grid place-items-center [background:#f3f1ff] text-[length:24px] mt-[3px] mb-[15px] mx-0 rounded-2xl',
  'link-error-reference': 'text-[#b0b1bd] text-[length:9px] mt-[22px]',
  'app-startup':
    'min-h-screen grid place-items-center [background:#f7f8fc] p-6',
  'app-startup-card':
    'w-[min(100%,440px)] flex flex-col items-center gap-3.5 border [background:#fff] shadow-[0_16px_50px_#25263b0d] text-center p-[30px] rounded-[14px] border-solid border-[#ededf3] [&_.brand]:mb-3 [&>.loading-spinner]:w-6 [&>.loading-spinner]:h-6 [&>.loading-spinner]:basis-6 [&_h1]:text-[length:19px] [&_h1]:m-0 [&_p]:text-[#85879a] [&_p]:text-[length:12px] [&_p]:leading-[1.6] [&_p]:m-0',
  'analytics-auth-prompt':
    'col-span-full flex flex-col items-start gap-2 [&_h2]:m-0 [&_p]:m-0 [&_h2]:[font:700_14px_"Manrope",sans-serif] [&_p]:text-[#85879a] [&_p]:text-[length:11px] [&_p]:leading-[1.6]',
  'qr-modal':
    'w-[min(100%,420px)] border [background:white] shadow-[0_22px_65px_#24243b30] animate-[modal-in_0.18s_ease-out] p-[23px] rounded-[14px] border-solid border-[#eeeef5] [&_.modal-heading]:mb-3.5 [&_.modal-actions]:items-center [&_.modal-actions]:[@media_(max-width:_680px)]:flex-wrap [@media_(max-width:_680px)]:p-[17px]',
  'qr-image-frame':
    'min-h-[230px] grid place-items-center border [background:#fcfcfe] p-3.5 rounded-[10px] border-solid border-[#ededf3] [&_img]:block [&_img]:w-[min(100%,230px)] [&_img]:h-auto [&_img]:[image-rendering:pixelated]',
  'qr-destination':
    '[overflow-wrap:anywhere] text-[#85879a] text-[length:10px] text-center mt-[11px] mb-0 mx-0',
  'qr-download':
    'min-h-[34px] text-white text-[length:10px] px-3 py-0 [@media_(max-width:_680px)]:flex-1',
  'qr-loading': 'flex items-center gap-[9px] text-[#77798c] text-[length:11px]',
  'loading-spinner':
    'w-[15px] h-[15px] flex-[0_0_15px] animate-[loading-spin_0.75s_linear_infinite] rounded-[50%] border-t-[#7165e8] border-2 border-solid border-[#e5e2fb]',
  'link-table-skeleton':
    'min-h-60 pt-[5px] pb-[15px] px-[18px] [@media_(max-width:_680px)]:px-3.5',
  'skeleton-row':
    'h-[43px] grid grid-cols-[minmax(100px,2fr)_0.7fr_0.9fr_0.5fr] items-center gap-4 [border-bottom:1px_solid_#f1f1f5] [&_span]:h-[9px] [&_span]:[background:linear-gradient(90deg,#f0f0f6_25%,#f8f8fb_45%,#f0f0f6_65%)] [&_span]:animate-[skeleton-shimmer_1.3s_ease-in-out_infinite] [&_span]:rounded-[5px] [&_span]:first:w-[72%] [&_span:nth-child(2)]:w-[58%] [&_span:nth-child(3)]:w-[68%] [&_span:nth-child(4)]:w-[76%] [@media_(max-width:_680px)]:grid-cols-[minmax(80px,2fr)_0.6fr_0.8fr] [@media_(max-width:_680px)]:gap-2.5 [&_span]:[@media_(max-width:_680px)]:last:hidden',
  'loading-message':
    'flex items-center justify-center gap-[9px] text-[#77798c] text-[length:11px] leading-normal text-left pt-3.5 pb-0.5 px-2.5 [@media_(max-width:_680px)]:justify-start',
  'links-load-error':
    'min-h-[235px] flex flex-col items-center justify-center gap-2.5 text-[#77798c] text-center p-5 [&_strong]:text-[#55576d] [&_strong]:text-[length:12px] [&_span]:max-w-[460px] [&_span]:text-[length:11px] [&_span]:leading-normal [&_.cancel-button]:min-h-8',
  'create-loading':
    'justify-start text-[#795f20] [background:#fff8e8] mx-0 my-[3px] px-2.5 py-2 rounded-[7px]',
};

const comboStyles = {
  'active.nav-item': 'text-[#6255d9] [background:#f1efff] font-bold',
  'purple.stat-icon': 'text-[#7568e9] [background:#f0eeff]',
  'mint.stat-icon': 'text-[#42aa86] [background:#e9f8f2]',
  'peach.stat-icon': 'text-[#e28b68] [background:#fff1e9]',
  'positive.stat-change': 'text-[#40a57d]',
  'neutral.stat-change':
    'text-[#77798c] [background:#f4f4f8] font-medium px-[7px] py-1 rounded-[5px]',
  'active.tab':
    'text-[#6558dc] font-bold after:absolute after:h-0.5 after:[background:#7165e8] after:content-[""] after:-bottom-px after:inset-x-0',
  'active.auth-tab':
    '[background:white] text-[#6255d9] shadow-[0_1px_4px_#25263b12] font-bold',
  'toast.visible': 'opacity-100 [transform:translateY(0)]',
  'open.sidebar': '[@media_(max-width:_680px)]:[transform:translateX(0)]',
  'disabled.qr-download': 'opacity-55 cursor-not-allowed',
};

const tagStyles = {
  body: 'min-w-80 [background:#f7f8fc] text-[color:var(--color-ink)] [font-family:var(--font-sans)] m-0',
  button:
    '[font:inherit] text-inherit [&:focus-visible]:[outline:3px_solid_#b9b3ff] [&:focus-visible]:outline-offset-2',
  input:
    '[font:inherit] [&:focus-visible]:[outline:3px_solid_#b9b3ff] [&:focus-visible]:outline-offset-2',
  a: 'text-inherit [text-decoration:none] [&:focus-visible]:[outline:3px_solid_#b9b3ff] [&:focus-visible]:outline-offset-2',
  h1: 'mt-0 [font:800_26px_"Manrope",sans-serif] tracking-[-0.8px] text-[#25263b] mb-1.5 [@media_(max-width:_680px)]:text-[length:23px]',
  h2: 'mt-0',
  p: 'mt-0',
  table: 'w-full text-left border-collapse [@media_(max-width:_680px)]:min-w-0',
  thead: '[background:#fcfcfe]',
  th: 'h-[35px] text-[#a1a3b2] text-[length:8px] font-bold tracking-[0.55px] [&:first-child]:pl-[18px] [&:last-child]:text-right [&:last-child]:pr-[18px] [&:first-child]:[@media_(max-width:_680px)]:pl-3.5 [&:last-child]:[@media_(max-width:_680px)]:pr-3.5 text-[length:12px] text-[length:10px]',
  td: '[&:first-child]:pl-[18px] [&:last-child]:text-right [&:last-child]:pr-[18px] h-12 [border-top:1px_solid_#f1f1f5] text-[#73758a] text-[length:9px] whitespace-nowrap [&:first-child]:[@media_(max-width:_680px)]:pl-3.5 [&:last-child]:[@media_(max-width:_680px)]:pr-3.5 text-[length:12px]',
  html: '[@media_(max-width:_680px)]:overflow-x-hidden',
};

classStyles['modal-backdrop'] = classStyles['modal-backdrop'].replace(
  /\shidden\b/,
  '',
);
classStyles['expiration-fields'] = classStyles['expiration-fields'].replace(
  /\shidden\b/,
  '',
);
for (const token of ['input-with-icon', 'slug-input']) {
  classStyles[token] = classStyles[token]
    .replace('shadow-[0_0_0_3px_#7165e812]', '')
    .replace('border-[#9b91f0]', '')
    .concat(
      ' focus-within:shadow-[0_0_0_3px_#7165e812] focus-within:border-[#9b91f0]',
    );
}

const percentWidths = Array.from(
  { length: 101 },
  (_, value) => 'w-[' + value + '%]',
);

export function tw(value = '') {
  const tokens = String(value).trim().split(/\s+/).filter(Boolean),
    output = [];
  // Preserve markers so parent utilities can still target descendants.
  for (const token of tokens) {
    if (classStyles[token]) output.push(classStyles[token], token);
    else output.push(token);
  }
  for (const [key, classes] of Object.entries(comboStyles))
    if (key.split('.').every((token) => tokens.includes(token)))
      output.push(classes);
  return output.join(' ');
}
export function twTag(tag) {
  return tagStyles[tag] ?? '';
}
export function percentWidth(value) {
  return percentWidths[Math.min(100, Math.max(0, Math.round(value)))];
}
