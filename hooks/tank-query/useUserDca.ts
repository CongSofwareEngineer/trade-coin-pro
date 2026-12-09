import { useQuery } from '@tanstack/react-query'

import { QUERY_KEY } from '@/constants/reactQuery'
import { USER_DCA_LIMIT } from '@/constants/dcaBot'
import DcaBotApi from '@/services/DcaBotApi'
import { UserDcaFilter } from '@/types/dcaBot'

type UseUserDcaParams = {
  page?: number
  limit?: number
  filter?: UserDcaFilter
}

const getData = async ({ queryKey }: { queryKey: any }) => {
  const [, page, limit, tokenInput, isPause, defi, platform] = queryKey

  return DcaBotApi.getUserDcaList(page, limit, { tokenInput, isPause, defi, platform })
}

const useUserDca = ({ page = 1, limit = USER_DCA_LIMIT, filter = {} }: UseUserDcaParams) => {
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: [QUERY_KEY.UserDca, page, limit, filter.tokenInput, filter.isPause, filter.defi, filter.platform],
    queryFn: getData,
    refetchOnWindowFocus: false,
  })

  return {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    list: data?.data || [],
    total: data?.pagination?.total || 0,
    totalPages: data?.pagination?.totalPages || 0,
  }
}

export default useUserDca
